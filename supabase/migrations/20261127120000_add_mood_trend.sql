-- The company's average mood per week, for the last 12 weeks on Brasília time. It follows the same privacy rules
-- as the mood summary:
-- - the window is fixed on the server, so HR can't compare windows to isolate a few days;
-- - a week with fewer than 3 people shows no average;
-- - only the rounded average comes back, without answer counts, so a hidden week can't be rebuilt by subtracting
--   the visible weeks from the 30-day summary.
create function public.get_mood_trend()
returns table (
  week_start date,
  average_mood numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with weeks as (
    select generate_series(
      date_trunc('week', now() at time zone 'America/Sao_Paulo') - interval '11 weeks',
      date_trunc('week', now() at time zone 'America/Sao_Paulo'),
      interval '1 week'
    )::date as week_start
  ),
  weekly_checkins as (
    select
      date_trunc('week', mood_checkins.checkin_date)::date as week_start,
      count(distinct mood_checkins.user_id) as people_count,
      avg(mood_checkins.mood) as average_mood
    from public.mood_checkins
    where (select public.is_admin())
      and mood_checkins.checkin_date >= (select min(weeks.week_start) from weeks)
    group by 1
  )
  select
    weeks.week_start,
    case when weekly_checkins.people_count >= 3 then round(weekly_checkins.average_mood, 1) end
  from weeks
  left join weekly_checkins on weekly_checkins.week_start = weeks.week_start
  order by weeks.week_start;
$$;

revoke execute on function public.get_mood_trend() from public, anon;
grant execute on function public.get_mood_trend() to authenticated;
