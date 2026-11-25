alter table public.profiles
  add column birth_date date,
  add column hire_date date;

-- Birth dates are personal: nobody reads the column directly, only the day and month
-- through get_upcoming_celebrations().
revoke select on public.profiles from anon, authenticated;
grant select (id, full_name, email, job_title, avatar_url, created_at, hire_date) on public.profiles to authenticated;

create function public.get_upcoming_celebrations(days_ahead integer default 30)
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
    where birth_date is not null
    union all
    select id, full_name, job_title, avatar_url, 'work_anniversary', hire_date
    from public.profiles
    where hire_date is not null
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

revoke execute on function public.get_upcoming_celebrations(integer) from public, anon;
grant execute on function public.get_upcoming_celebrations(integer) to authenticated;
