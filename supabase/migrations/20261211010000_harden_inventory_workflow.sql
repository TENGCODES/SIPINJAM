-- Enforce private, per-day booking capacity and serialize all stock mutations.
-- Apply after the initial schema and profile role protection migrations.

create or replace function public.get_item_availability(p_item_id uuid, p_start_date date, p_end_date date)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  inventory public.items;
  peak_quantity integer;
begin
  if auth.uid() is null or public.get_my_role() is null then
    raise exception 'Masuk dengan akun kampus untuk memeriksa jadwal';
  end if;
  if p_start_date is null or p_end_date is null or p_end_date < p_start_date
    or p_end_date - p_start_date > 365 then
    raise exception 'Rentang tanggal peminjaman tidak valid';
  end if;

  select * into inventory from public.items where id = p_item_id;
  if inventory.id is null or not inventory.is_active or inventory.condition = 'rusak' then
    return 0;
  end if;

  -- Sum deltas at interval boundaries, so independent reservations on different
  -- dates do not consume each other's capacity. No borrower details are returned.
  with reservations as (
    select quantity, greatest(start_date, p_start_date) as starts,
      least(case when status = 'dipinjam' then greatest(end_date, (now() at time zone 'Asia/Jakarta')::date) else end_date end, p_end_date) as ends
    from public.loans
    where item_id = p_item_id and status in ('menunggu', 'disetujui', 'dipinjam')
      and start_date <= p_end_date
      and (case when status = 'dipinjam' then greatest(end_date, (now() at time zone 'Asia/Jakarta')::date) else end_date end) >= p_start_date
  ), events as (
    select starts as day, quantity as delta from reservations
    union all
    select ends + 1, -quantity from reservations
  ), totals as (
    select sum(sum(delta)) over (order by day) as quantity from events group by day
  )
  select coalesce(max(quantity), 0) into peak_quantity from totals;

  return greatest(0, least(inventory.available_stock, inventory.total_stock - peak_quantity));
end;
$$;
revoke all on function public.get_item_availability(uuid, date, date) from public;
grant execute on function public.get_item_availability(uuid, date, date) to authenticated;

create or replace function public.validate_loan_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  inventory public.items;
  capacity integer;
begin
  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id or new.user_id is distinct from old.user_id
      or new.item_id is distinct from old.item_id or new.quantity is distinct from old.quantity
      or new.start_date is distinct from old.start_date or new.end_date is distinct from old.end_date
      or new.pickup_time is distinct from old.pickup_time or new.purpose is distinct from old.purpose
      or new.notes is distinct from old.notes or new.created_at is distinct from old.created_at then
      raise exception 'Detail pengajuan tidak dapat diubah setelah dibuat';
    end if;
    return new;
  end if;

  if new.status <> 'menunggu' or new.approved_by is not null or new.reject_reason is not null
    or new.handed_over_at is not null or new.returned_at is not null then
    raise exception 'Data pengajuan baru tidak valid';
  end if;
  if new.start_date < (now() at time zone 'Asia/Jakarta')::date or new.end_date < new.start_date then
    raise exception 'Tanggal pengajuan tidak valid atau sudah berlalu';
  end if;
  if new.quantity <= 0 then raise exception 'Jumlah peminjaman harus lebih dari nol'; end if;
  if length(trim(new.purpose)) < 5 or length(new.purpose) > 500 or length(coalesce(new.notes, '')) > 1000 then
    raise exception 'Tujuan wajib 5–500 karakter dan catatan maksimal 1.000 karakter';
  end if;

  -- All new requests lock the same item row before reading reservations.
  select * into inventory from public.items where id = new.item_id for update;
  if inventory.id is null or not inventory.is_active or inventory.condition = 'rusak' then
    raise exception 'Barang tidak ditemukan atau sedang tidak dapat dipinjam';
  end if;
  if new.end_date - new.start_date + 1 > inventory.max_duration_days then
    raise exception 'Durasi peminjaman melebihi batas maksimal barang';
  end if;
  capacity := public.get_item_availability(new.item_id, new.start_date, new.end_date);
  if new.quantity > capacity then
    raise exception 'Jadwal peminjaman melebihi stok pada tanggal yang dipilih';
  end if;
  new.purpose := trim(new.purpose);
  new.created_at := now();
  return new;
end;
$$;

create or replace function public.protect_item_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  borrowed integer;
  peak_quantity integer;
begin
  if new.total_stock <= 0 or new.max_duration_days not between 1 and 365 then
    raise exception 'Stok harus positif dan durasi maksimal antara 1–365 hari';
  end if;
  if length(trim(new.code)) < 2 or length(trim(new.name)) < 3 or length(trim(new.location)) < 2 then
    raise exception 'Kode, nama, dan lokasi barang wajib diisi';
  end if;
  if tg_op = 'INSERT' then
    new.available_stock := new.total_stock;
    return new;
  end if;
  if new.id is distinct from old.id then raise exception 'Identitas barang tidak dapat diubah'; end if;

  -- Nested updates originate in the transactional loan transition trigger.
  if pg_trigger_depth() > 1 then return new; end if;

  borrowed := old.total_stock - old.available_stock;
  if new.total_stock < borrowed then
    raise exception 'Stok total tidak boleh kurang dari jumlah unit yang sedang dipinjam';
  end if;
  new.available_stock := new.total_stock - borrowed;
  if new.total_stock < old.total_stock then
    with reservations as (
      select quantity, greatest(start_date, (now() at time zone 'Asia/Jakarta')::date) as starts,
        case when status = 'dipinjam' then greatest(end_date, (now() at time zone 'Asia/Jakarta')::date) else end_date end as ends
      from public.loans where item_id = old.id and status in ('menunggu', 'disetujui', 'dipinjam')
        and (status = 'dipinjam' or end_date >= (now() at time zone 'Asia/Jakarta')::date)
    ), events as (
      select starts as day, quantity as delta from reservations
      union all select ends + 1, -quantity from reservations
    ), totals as (
      select sum(sum(delta)) over (order by day) as quantity from events group by day
    ) select coalesce(max(quantity), 0) into peak_quantity from totals;
    if new.total_stock < peak_quantity then
      raise exception 'Stok total tidak mencukupi untuk jadwal peminjaman yang sudah tercatat';
    end if;
  end if;
  return new;
end;
$$;
create trigger items_protect_stock before insert or update on public.items
for each row execute function public.protect_item_stock();

create or replace function public.process_loan_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_rows integer;
begin
  if new.status = old.status then
    if new.approved_by is distinct from old.approved_by or new.reject_reason is distinct from old.reject_reason
      or new.handed_over_at is distinct from old.handed_over_at or new.returned_at is distinct from old.returned_at then
      raise exception 'Data transisi peminjaman tidak dapat diubah langsung';
    end if;
    return new;
  end if;

  new.approved_by := old.approved_by;
  new.handed_over_at := old.handed_over_at;
  new.returned_at := old.returned_at;
  if old.status = 'menunggu' and new.status = 'disetujui' then
    if old.end_date < (now() at time zone 'Asia/Jakarta')::date then
      raise exception 'Jadwal pengajuan sudah berlalu. Tolak pengajuan dan minta pengajuan baru';
    end if;
    new.approved_by := auth.uid();
    new.reject_reason := null;
  elsif old.status = 'menunggu' and new.status = 'ditolak' then
    if nullif(trim(new.reject_reason), '') is null then raise exception 'Alasan penolakan wajib diisi'; end if;
    new.reject_reason := trim(new.reject_reason);
    new.approved_by := null;
  elsif old.status = 'disetujui' and new.status = 'dipinjam' then
    if (now() at time zone 'Asia/Jakarta')::date not between old.start_date and old.end_date then
      raise exception 'Serah terima hanya dapat dicatat selama jadwal peminjaman';
    end if;
    update public.items set available_stock = available_stock - old.quantity
    where id = old.item_id and is_active and condition <> 'rusak' and available_stock >= old.quantity;
    get diagnostics updated_rows = row_count;
    if updated_rows <> 1 then raise exception 'Barang tidak aktif, rusak, atau stok tidak mencukupi untuk serah terima'; end if;
    new.handed_over_at := now();
    new.reject_reason := null;
  elsif old.status = 'dipinjam' and new.status = 'dikembalikan' then
    update public.items set available_stock = available_stock + old.quantity
    where id = old.item_id and available_stock + old.quantity <= total_stock;
    get diagnostics updated_rows = row_count;
    if updated_rows <> 1 then raise exception 'Stok tersedia melebihi stok total'; end if;
    new.returned_at := now();
    new.reject_reason := null;
  else
    raise exception 'Perubahan status peminjaman tidak diizinkan';
  end if;
  return new;
end;
$$;

-- NULL roles must fail closed. All transitions go through these four RPCs.
create or replace function public.approve_loan(p_loan_id uuid)
returns public.loans language plpgsql security definer set search_path = public as $$
declare result public.loans;
begin
  if not coalesce(public.get_my_role() in ('petugas', 'admin'), false) then raise exception 'Hanya petugas atau admin yang dapat menyetujui pengajuan'; end if;
  update public.loans set status = 'disetujui' where id = p_loan_id and status = 'menunggu' returning * into result;
  if result.id is null then raise exception 'Pengajuan tidak ditemukan atau sudah diproses'; end if;
  return result;
end; $$;
create or replace function public.reject_loan(p_loan_id uuid, p_reason text)
returns public.loans language plpgsql security definer set search_path = public as $$
declare result public.loans;
begin
  if not coalesce(public.get_my_role() in ('petugas', 'admin'), false) then raise exception 'Hanya petugas atau admin yang dapat menolak pengajuan'; end if;
  if nullif(trim(p_reason), '') is null then raise exception 'Alasan penolakan wajib diisi'; end if;
  update public.loans set status = 'ditolak', reject_reason = trim(p_reason) where id = p_loan_id and status = 'menunggu' returning * into result;
  if result.id is null then raise exception 'Pengajuan tidak ditemukan atau sudah diproses'; end if;
  return result;
end; $$;
create or replace function public.handover_loan(p_loan_id uuid)
returns public.loans language plpgsql security definer set search_path = public as $$
declare result public.loans;
begin
  if not coalesce(public.get_my_role() in ('petugas', 'admin'), false) then raise exception 'Hanya petugas atau admin yang dapat mencatat serah terima'; end if;
  update public.loans set status = 'dipinjam' where id = p_loan_id and status = 'disetujui' returning * into result;
  if result.id is null then raise exception 'Pengajuan tidak ditemukan atau belum disetujui'; end if;
  return result;
end; $$;
create or replace function public.return_loan(p_loan_id uuid)
returns public.loans language plpgsql security definer set search_path = public as $$
declare result public.loans;
begin
  if not coalesce(public.get_my_role() in ('petugas', 'admin'), false) then raise exception 'Hanya petugas atau admin yang dapat mencatat pengembalian'; end if;
  update public.loans set status = 'dikembalikan' where id = p_loan_id and status = 'dipinjam' returning * into result;
  if result.id is null then raise exception 'Peminjaman tidak ditemukan atau sudah dikembalikan'; end if;
  return result;
end; $$;

revoke update on public.loans from authenticated;
drop policy loans_update_staff on public.loans;
drop policy loans_insert_own on public.loans;
create policy loans_insert_own on public.loans for insert to authenticated
with check (user_id = auth.uid() and public.get_my_role() in ('mahasiswa', 'dosen')
  and status = 'menunggu' and approved_by is null and reject_reason is null
  and handed_over_at is null and returned_at is null);

drop policy categories_insert_staff on public.categories;
drop policy categories_update_staff on public.categories;
drop policy categories_delete_staff on public.categories;
create policy categories_insert_admin on public.categories for insert to authenticated
with check (public.get_my_role() = 'admin');
create policy categories_update_admin on public.categories for update to authenticated
using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');
create policy categories_delete_admin on public.categories for delete to authenticated
using (public.get_my_role() = 'admin');

create or replace function public.prevent_profile_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.id is distinct from old.id or new.created_at is distinct from old.created_at then
    raise exception 'Identitas profil tidak dapat diubah';
  end if;
  if new.role is distinct from old.role and auth.uid() is not null then
    if public.get_my_role() is distinct from 'admin'::public.user_role then
      raise exception 'Hanya admin yang dapat mengubah peran akun';
    end if;
    if old.id = auth.uid() then raise exception 'Peran admin sendiri tidak dapat diubah'; end if;
  end if;
  return new;
end; $$;
drop trigger profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'item-images';
