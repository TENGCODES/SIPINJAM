-- SIPINJAM initial database schema.
-- This migration is designed to run in the Supabase SQL Editor or through Supabase CLI.

create extension if not exists pgcrypto;

create type public.user_role as enum ('mahasiswa', 'dosen', 'petugas', 'admin');
create type public.loan_status as enum ('menunggu', 'disetujui', 'ditolak', 'dipinjam', 'dikembalikan');
create type public.item_condition as enum ('baik', 'cukup', 'rusak');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  nim_nip text,
  role public.user_role not null default 'mahasiswa',
  phone text,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text not null default 'cube-outline',
  color text not null default '#D9E4C8',
  created_at timestamptz not null default timezone('utc', now())
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  description text not null default '',
  condition public.item_condition not null default 'baik',
  location text not null default '',
  total_stock integer not null check (total_stock > 0),
  available_stock integer not null check (available_stock >= 0 and available_stock <= total_stock),
  max_duration_days integer not null default 3 check (max_duration_days > 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  item_id uuid not null references public.items(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  start_date date not null,
  end_date date not null,
  pickup_time time not null,
  purpose text not null,
  notes text,
  status public.loan_status not null default 'menunggu',
  reject_reason text,
  approved_by uuid references public.profiles(id) on delete set null,
  handed_over_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint loans_date_order check (end_date >= start_date)
);

create index loans_user_id_idx on public.loans(user_id);
create index loans_item_id_idx on public.loans(item_id);
create index loans_status_idx on public.loans(status);
create index items_category_id_idx on public.items(category_id);

grant select on public.profiles to authenticated;
grant update on public.profiles to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select, insert, update on public.loans to authenticated;

-- This helper is SECURITY DEFINER so RLS policies can read the current user's role
-- without recursively selecting from profiles through its own policies.
create or replace function public.get_my_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

revoke all on function public.get_my_role() from public;
grant execute on function public.get_my_role() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, nim_nip)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'nim_nip'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- Validate the request and reserve the item's capacity for overlapping active requests.
-- Locking the item row serializes concurrent requests for the same item.
create or replace function public.validate_loan_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  item_total integer;
  item_max_duration integer;
  overlapping_quantity integer;
begin
  if new.end_date < new.start_date then
    raise exception 'Tanggal selesai harus sama atau setelah tanggal mulai';
  end if;

  if new.quantity <= 0 then
    raise exception 'Jumlah peminjaman harus lebih dari nol';
  end if;

  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id
      or new.item_id is distinct from old.item_id
      or new.quantity is distinct from old.quantity
      or new.start_date is distinct from old.start_date
      or new.end_date is distinct from old.end_date
      or new.pickup_time is distinct from old.pickup_time
      or new.purpose is distinct from old.purpose
      or new.notes is distinct from old.notes
      or new.created_at is distinct from old.created_at then
      raise exception 'Detail pengajuan tidak dapat diubah setelah dibuat';
    end if;

    return new;
  end if;

  if new.status <> 'menunggu' then
    raise exception 'Pengajuan baru harus berstatus menunggu';
  end if;

  select total_stock, max_duration_days
  into item_total, item_max_duration
  from public.items
  where id = new.item_id
    and is_active = true
  for update;

  if item_total is null then
    raise exception 'Barang tidak ditemukan atau tidak aktif';
  end if;

  if new.end_date - new.start_date + 1 > item_max_duration then
    raise exception 'Durasi peminjaman melebihi batas maksimal barang';
  end if;

  select coalesce(sum(quantity), 0)
  into overlapping_quantity
  from public.loans
  where item_id = new.item_id
    and status in ('menunggu', 'disetujui', 'dipinjam')
    and start_date <= new.end_date
    and end_date >= new.start_date;

  if overlapping_quantity + new.quantity > item_total then
    raise exception 'Jadwal peminjaman melebihi stok pada tanggal yang dipilih';
  end if;

  return new;
end;
$$;

create trigger loans_validate_request
  before insert or update on public.loans
  for each row execute function public.validate_loan_request();

-- Apply stock changes in the same transaction as the status transition.
-- The RPC functions below are the public application API for these transitions,
-- while this trigger also keeps staff updates safe if they are made through SQL.
create or replace function public.process_loan_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  stock_updated boolean;
  updated_rows integer;
begin
  if new.status = old.status then
    if new.approved_by is distinct from old.approved_by
      or new.handed_over_at is distinct from old.handed_over_at
      or new.returned_at is distinct from old.returned_at then
      raise exception 'Data transisi peminjaman tidak dapat diubah langsung';
    end if;

    return new;
  end if;

  if old.status = 'menunggu' and new.status = 'disetujui' then
    if new.handed_over_at is not null or new.returned_at is not null then
      raise exception 'Waktu serah terima atau pengembalian tidak valid';
    end if;
    new.approved_by = coalesce(new.approved_by, auth.uid());
    new.reject_reason = null;
  elsif old.status = 'menunggu' and new.status = 'ditolak' then
    if nullif(trim(new.reject_reason), '') is null then
      raise exception 'Alasan penolakan wajib diisi';
    end if;
    if new.handed_over_at is not null or new.returned_at is not null then
      raise exception 'Waktu serah terima atau pengembalian tidak valid';
    end if;
    new.approved_by = null;
  elsif old.status = 'disetujui' and new.status = 'dipinjam' then
    if new.returned_at is not null then
      raise exception 'Waktu pengembalian tidak valid';
    end if;
    update public.items
    set available_stock = available_stock - new.quantity
    where id = new.item_id
      and available_stock >= new.quantity;
    get diagnostics updated_rows = row_count;
    stock_updated = updated_rows > 0;

    if not stock_updated then
      raise exception 'Stok tersedia tidak mencukupi untuk serah terima';
    end if;

    new.handed_over_at = coalesce(new.handed_over_at, timezone('utc', now()));
  elsif old.status = 'dipinjam' and new.status = 'dikembalikan' then
    if old.handed_over_at is null or old.returned_at is not null then
      raise exception 'Data serah terima tidak valid';
    end if;
    update public.items
    set available_stock = available_stock + new.quantity
    where id = new.item_id
      and available_stock + new.quantity <= total_stock;
    get diagnostics updated_rows = row_count;
    stock_updated = updated_rows > 0;

    if not stock_updated then
      raise exception 'Stok tersedia melebihi stok total';
    end if;

    new.returned_at = coalesce(new.returned_at, timezone('utc', now()));
  else
    raise exception 'Perubahan status peminjaman tidak diizinkan';
  end if;

  return new;
end;
$$;

create trigger loans_process_transition
  before update on public.loans
  for each row execute function public.process_loan_transition();

create or replace function public.approve_loan(p_loan_id uuid)
returns public.loans
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.loans;
begin
  if public.get_my_role() not in ('petugas', 'admin') then
    raise exception 'Hanya petugas atau admin yang dapat menyetujui pengajuan';
  end if;

  update public.loans
  set status = 'disetujui',
      approved_by = auth.uid(),
      reject_reason = null
  where id = p_loan_id
    and status = 'menunggu'
  returning * into result;

  if result.id is null then
    raise exception 'Pengajuan tidak ditemukan atau sudah diproses';
  end if;

  return result;
end;
$$;

create or replace function public.reject_loan(p_loan_id uuid, p_reason text)
returns public.loans
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.loans;
begin
  if public.get_my_role() not in ('petugas', 'admin') then
    raise exception 'Hanya petugas atau admin yang dapat menolak pengajuan';
  end if;

  if nullif(trim(p_reason), '') is null then
    raise exception 'Alasan penolakan wajib diisi';
  end if;

  update public.loans
  set status = 'ditolak',
      reject_reason = trim(p_reason),
      approved_by = null
  where id = p_loan_id
    and status = 'menunggu'
  returning * into result;

  if result.id is null then
    raise exception 'Pengajuan tidak ditemukan atau sudah diproses';
  end if;

  return result;
end;
$$;

create or replace function public.handover_loan(p_loan_id uuid)
returns public.loans
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.loans;
begin
  if public.get_my_role() not in ('petugas', 'admin') then
    raise exception 'Hanya petugas atau admin yang dapat mencatat serah terima';
  end if;

  update public.loans
  set status = 'dipinjam'
  where id = p_loan_id
    and status = 'disetujui'
  returning * into result;

  if result.id is null then
    raise exception 'Pengajuan tidak ditemukan atau belum disetujui';
  end if;

  return result;
end;
$$;

create or replace function public.return_loan(p_loan_id uuid)
returns public.loans
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.loans;
begin
  if public.get_my_role() not in ('petugas', 'admin') then
    raise exception 'Hanya petugas atau admin yang dapat mencatat pengembalian';
  end if;

  update public.loans
  set status = 'dikembalikan'
  where id = p_loan_id
    and status = 'dipinjam'
  returning * into result;

  if result.id is null then
    raise exception 'Peminjaman tidak ditemukan atau sudah dikembalikan';
  end if;

  return result;
end;
$$;

revoke all on function public.approve_loan(uuid) from public;
revoke all on function public.reject_loan(uuid, text) from public;
revoke all on function public.handover_loan(uuid) from public;
revoke all on function public.return_loan(uuid) from public;
grant execute on function public.approve_loan(uuid) to authenticated;
grant execute on function public.reject_loan(uuid, text) to authenticated;
grant execute on function public.handover_loan(uuid) to authenticated;
grant execute on function public.return_loan(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.loans enable row level security;

create policy profiles_select_own
  on public.profiles for select to authenticated
  using (id = auth.uid());

create policy profiles_select_staff
  on public.profiles for select to authenticated
  using (public.get_my_role() in ('petugas', 'admin'));

create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.get_my_role());

create policy profiles_update_admin
  on public.profiles for update to authenticated
  using (public.get_my_role() = 'admin')
  with check (public.get_my_role() = 'admin');

create policy categories_select_authenticated
  on public.categories for select to authenticated
  using (true);

create policy categories_insert_staff
  on public.categories for insert to authenticated
  with check (public.get_my_role() in ('petugas', 'admin'));

create policy categories_update_staff
  on public.categories for update to authenticated
  using (public.get_my_role() in ('petugas', 'admin'))
  with check (public.get_my_role() in ('petugas', 'admin'));

create policy categories_delete_staff
  on public.categories for delete to authenticated
  using (public.get_my_role() in ('petugas', 'admin'));

create policy items_select_authenticated
  on public.items for select to authenticated
  using (true);

create policy items_insert_staff
  on public.items for insert to authenticated
  with check (public.get_my_role() in ('petugas', 'admin'));

create policy items_update_staff
  on public.items for update to authenticated
  using (public.get_my_role() in ('petugas', 'admin'))
  with check (public.get_my_role() in ('petugas', 'admin'));

create policy items_delete_staff
  on public.items for delete to authenticated
  using (public.get_my_role() in ('petugas', 'admin'));

create policy loans_select_own
  on public.loans for select to authenticated
  using (user_id = auth.uid());

create policy loans_select_staff
  on public.loans for select to authenticated
  using (public.get_my_role() in ('petugas', 'admin'));

create policy loans_insert_own
  on public.loans for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'menunggu'
    and approved_by is null
    and reject_reason is null
    and handed_over_at is null
    and returned_at is null
  );

create policy loans_update_staff
  on public.loans for update to authenticated
  using (public.get_my_role() in ('petugas', 'admin'))
  with check (public.get_my_role() in ('petugas', 'admin'));

-- Public reads are served by Supabase's public bucket URL. Writes remain role protected.
insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do update set public = true;

create policy item_images_public_read
  on storage.objects for select to public
  using (bucket_id = 'item-images');

create policy item_images_staff_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'item-images'
    and public.get_my_role() in ('petugas', 'admin')
  );

create policy item_images_staff_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'item-images'
    and public.get_my_role() in ('petugas', 'admin')
  )
  with check (
    bucket_id = 'item-images'
    and public.get_my_role() in ('petugas', 'admin')
  );

create policy item_images_staff_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'item-images'
    and public.get_my_role() in ('petugas', 'admin')
  );
