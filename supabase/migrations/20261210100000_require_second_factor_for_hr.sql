-- HR changes roles, reads the team's details and messages everyone, so a stolen password alone must not be enough:
-- HR powers only work in a session that also passed the authenticator app's code (assurance level aal2).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.jwt() ->> 'aal') = 'aal2' and exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin' and deactivated_at is null
  );
$$;
