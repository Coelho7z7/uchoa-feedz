-- Closes two ways for HR to narrow the summary down to one person's answers:
-- - the window is now fixed on the server, so HR can't compare 30 days against 29 to isolate a single day;
-- - the company total only shows when the hidden groups add up to 0 or at least 3 people,
--   so subtracting the visible departments from it never reveals a group that is too small.
drop function public.get_mood_summary(integer);

create function public.get_mood_summary()
returns table (
  department text,
  is_company_total boolean,
  people_count bigint,
  checkin_count bigint,
  average_mood numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with recent_checkins as (
    select profiles.department, mood_checkins.user_id, mood_checkins.mood
    from public.mood_checkins
    join public.profiles on profiles.id = mood_checkins.user_id
    where (select public.is_admin())
      and mood_checkins.checkin_date > (now() at time zone 'America/Sao_Paulo')::date - 30
  ),
  department_groups as (
    select
      recent_checkins.department,
      count(distinct recent_checkins.user_id) as people_count,
      count(*) as checkin_count,
      avg(recent_checkins.mood) as average_mood
    from recent_checkins
    group by recent_checkins.department
  ),
  company_total as (
    select
      count(distinct recent_checkins.user_id) as people_count,
      count(*) as checkin_count,
      avg(recent_checkins.mood) as average_mood
    from recent_checkins
  ),
  hidden_people as (
    select coalesce(sum(department_groups.people_count), 0) as people_count
    from department_groups
    where department_groups.people_count < 3
  )
  select
    department_groups.department,
    false,
    department_groups.people_count,
    department_groups.checkin_count,
    round(department_groups.average_mood, 1)
  from department_groups
  where department_groups.people_count >= 3
  union all
  select
    null,
    true,
    company_total.people_count,
    company_total.checkin_count,
    round(company_total.average_mood, 1)
  from company_total, hidden_people
  where company_total.people_count >= 3
    and (hidden_people.people_count = 0 or hidden_people.people_count >= 3);
$$;

revoke execute on function public.get_mood_summary() from public, anon;
grant execute on function public.get_mood_summary() to authenticated;
