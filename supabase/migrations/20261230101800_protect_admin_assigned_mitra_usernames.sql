create or replace function public.prevent_self_assigned_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.username is distinct from old.username
     and auth.uid() is not null
     and not exists (
       select 1
       from public.user_roles
       where user_id = auth.uid()
         and role = 'admin'::public.app_role
     )
  then
    raise exception 'Username hanya dapat ditetapkan oleh Admin';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_self_assigned_username on public.profiles;
create trigger profiles_prevent_self_assigned_username
before update of username on public.profiles
for each row execute function public.prevent_self_assigned_username();

revoke all on function public.prevent_self_assigned_username() from public, anon, authenticated;
