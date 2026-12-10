-- Prevent regular users from changing their own role through the profile update policy.

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
    and auth.uid() is not null
    and public.get_my_role() is distinct from 'admin'::public.user_role then
    raise exception 'Hanya admin yang dapat mengubah peran akun';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update of role on public.profiles
  for each row execute function public.prevent_profile_role_escalation();
