-- The welcome page sets the name and the first password without asking for a current one,
-- so it only stays open until the person completes it.
alter table public.profiles add column welcomed_at timestamptz;

-- Everyone who already has a password has been through the welcome page.
update public.profiles
set welcomed_at = now()
where id in (select id from auth.users where coalesce(encrypted_password, '') <> '');

grant select (welcomed_at) on public.profiles to authenticated;

create function public.complete_welcome()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set welcomed_at = now() where id = (select auth.uid()) and welcomed_at is null;
$$;

revoke execute on function public.complete_welcome() from public, anon;
grant execute on function public.complete_welcome() to authenticated;
