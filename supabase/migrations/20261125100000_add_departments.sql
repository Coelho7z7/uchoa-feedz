alter table public.profiles
  add column department text check (
    department in (
      'board',
      'engineering',
      'projects',
      'budgeting',
      'planning',
      'procurement',
      'finance',
      'human_resources',
      'sales',
      'marketing',
      'legal',
      'technology',
      'administration',
      'quality_safety'
    )
  );

grant select (department) on public.profiles to authenticated;

-- The HR panel functions gain the department, so they are recreated with the new signature.
drop function public.get_people_for_admin();

create function public.get_people_for_admin()
returns table (
  id uuid,
  full_name text,
  email text,
  job_title text,
  department text,
  avatar_url text,
  birth_date date,
  hire_date date,
  role text,
  has_signed_in boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    profiles.id,
    profiles.full_name,
    profiles.email,
    profiles.job_title,
    profiles.department,
    profiles.avatar_url,
    profiles.birth_date,
    profiles.hire_date,
    profiles.role,
    users.last_sign_in_at is not null
  from public.profiles
  join auth.users on users.id = profiles.id
  where (select public.is_admin())
  order by profiles.full_name;
$$;

revoke execute on function public.get_people_for_admin() from public, anon;
grant execute on function public.get_people_for_admin() to authenticated;

drop function public.update_profile_as_admin(uuid, text, text, date, date, text);

create function public.update_profile_as_admin(
  target_profile_id uuid,
  new_full_name text,
  new_job_title text,
  new_department text,
  new_birth_date date,
  new_hire_date date,
  new_role text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can edit profiles' using errcode = '42501';
  end if;

  -- Keeps HR from locking themselves out of the panel by accident.
  if target_profile_id = (select auth.uid()) and new_role <> 'admin' then
    raise exception 'Admins cannot remove their own admin role';
  end if;

  update public.profiles
  set
    full_name = new_full_name,
    job_title = new_job_title,
    department = new_department,
    birth_date = new_birth_date,
    hire_date = new_hire_date,
    role = new_role
  where id = target_profile_id;
end;
$$;

revoke execute on function public.update_profile_as_admin(uuid, text, text, text, date, date, text) from public, anon;
grant execute on function public.update_profile_as_admin(uuid, text, text, text, date, date, text) to authenticated;
