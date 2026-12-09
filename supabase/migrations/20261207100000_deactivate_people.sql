-- When someone leaves the company, HR turns their access off instead of deleting the account, which would take
-- their posts, comments and praise with it. They can no longer sign in and drop out of the lists of colleagues.
alter table public.profiles add column deactivated_at timestamptz;

grant select (deactivated_at) on public.profiles to authenticated;

-- A deactivated HR person loses the panel at once, even while their last session token is still valid.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin' and deactivated_at is null
  );
$$;

create function public.set_access_as_admin(target_profile_id uuid, has_access boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can turn access on or off' using errcode = '42501';
  end if;

  -- Keeps HR from locking themselves out of the app by accident.
  if target_profile_id = (select auth.uid()) then
    raise exception 'Admins cannot turn off their own access';
  end if;

  update public.profiles
  set deactivated_at = case when has_access then null else coalesce(deactivated_at, now()) end
  where id = target_profile_id;

  if not found then
    raise exception 'Person not found' using errcode = 'P0002';
  end if;

  -- Auth refuses to sign in a banned person or refresh their session, and deleting the sessions ends the ones
  -- already open. A token issued before this keeps working until it expires, within the hour.
  update auth.users
  set banned_until = case when has_access then null else now() + interval '100 years' end
  where id = target_profile_id;

  if not has_access then
    delete from auth.sessions where user_id = target_profile_id;
  end if;
end;
$$;

revoke execute on function public.set_access_as_admin(uuid, boolean) from public, anon;
grant execute on function public.set_access_as_admin(uuid, boolean) to authenticated;

-- The HR panel functions gain the deactivation date, so they are recreated with the new signature.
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
  has_signed_in boolean,
  deactivated_at timestamptz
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
    users.last_sign_in_at is not null,
    profiles.deactivated_at
  from public.profiles
  join auth.users on users.id = profiles.id
  where (select public.is_admin())
  order by profiles.full_name;
$$;

revoke execute on function public.get_people_for_admin() from public, anon;
grant execute on function public.get_people_for_admin() to authenticated;

-- People who left are no longer celebrated, reminded or notified for their old department.
create or replace function public.get_upcoming_celebrations(days_ahead integer default 30)
returns table (
  profile_id uuid,
  full_name text,
  job_title text,
  avatar_url text,
  celebration_kind text,
  celebration_date date,
  years_completed integer,
  is_today boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  -- Celebrations follow the company's local calendar day.
  with today as (
    select (now() at time zone 'America/Sao_Paulo')::date as current_day
  ),
  milestones as (
    select id, full_name, job_title, avatar_url, 'birthday' as celebration_kind, birth_date as original_date
    from public.profiles
    where birth_date is not null and deactivated_at is null
    union all
    select id, full_name, job_title, avatar_url, 'work_anniversary', hire_date
    from public.profiles
    where hire_date is not null and deactivated_at is null
  ),
  completed_years as (
    select milestones.*, today.current_day,
      extract(year from age(today.current_day, milestones.original_date))::integer as years_so_far
    from milestones
    cross join today
    where milestones.original_date <= today.current_day
  ),
  next_occurrences as (
    select completed_years.*,
      case
        when (original_date + make_interval(years => years_so_far))::date = current_day
          then current_day
        else (original_date + make_interval(years => years_so_far + 1))::date
      end as next_date
    from completed_years
  )
  select
    id,
    full_name,
    job_title,
    avatar_url,
    celebration_kind,
    next_date,
    case when celebration_kind = 'work_anniversary'
      then extract(year from age(next_date, original_date))::integer
    end,
    next_date = current_day
  from next_occurrences
  where next_date <= current_day + days_ahead
    -- The hiring day itself is not an anniversary yet.
    and not (celebration_kind = 'work_anniversary' and next_date = original_date)
  order by next_date, full_name;
$$;

create or replace function public.get_birthdays()
returns table (
  profile_id uuid,
  birth_month integer,
  birth_day integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select id, extract(month from birth_date)::integer, extract(day from birth_date)::integer
  from public.profiles
  where birth_date is not null and deactivated_at is null;
$$;

create or replace function public.remind_announcement_readers(target_post_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  reminded_count integer;
begin
  if not public.is_admin() then
    raise exception 'Only HR can send reminders' using errcode = '42501';
  end if;

  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, (select auth.uid()), 'announcement_reminder', posts.id
  from public.posts
  join public.profiles on profiles.id <> posts.author_id and profiles.deactivated_at is null
  join auth.users on users.id = profiles.id and users.last_sign_in_at is not null
  where posts.id = target_post_id
    and posts.kind = 'announcement'
    and not exists (
      select 1
      from public.announcement_reads
      where announcement_reads.post_id = posts.id and announcement_reads.user_id = profiles.id
    );

  get diagnostics reminded_count = row_count;
  return reminded_count;
end;
$$;

create or replace function public.notify_post_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind = 'praise' and new.praised_user_id is not null then
    insert into public.notifications (recipient_id, actor_id, kind, post_id)
    values (new.praised_user_id, new.author_id, 'praise', new.id);
  elsif new.kind = 'praise' and new.praised_department is not null then
    insert into public.notifications (recipient_id, actor_id, kind, post_id)
    select profiles.id, new.author_id, 'department_praise', new.id
    from public.profiles
    where profiles.department = new.praised_department
      and profiles.id <> new.author_id
      and profiles.deactivated_at is null;
  end if;

  perform public.notify_post_mentions(new, new.mentioned_user_ids);
  return new;
end;
$$;
