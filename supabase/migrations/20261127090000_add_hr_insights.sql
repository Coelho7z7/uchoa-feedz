-- Engagement numbers for the HR panel, in whole weeks on Brasília time. They count what people did on the Mural,
-- never what they wrote; private feedback and mood check-ins stay out.
create function public.get_hr_insights(week_count integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  insights jsonb;
begin
  if not public.is_admin() then
    raise exception 'Only HR can see the insights' using errcode = '42501';
  end if;

  with period as (
    select
      (date_trunc('week', now() at time zone 'America/Sao_Paulo')
        - make_interval(weeks => least(greatest(week_count, 1), 52) - 1)) at time zone 'America/Sao_Paulo' as starts_at
  ),
  activities as (
    select posts.author_id as person_id, posts.created_at,
      case when posts.kind = 'praise' then 'praise' else 'post' end as activity
    from public.posts
    where posts.created_at >= (select period.starts_at from period)
    union all
    select comments.author_id, comments.created_at, 'comment'
    from public.comments
    where comments.created_at >= (select period.starts_at from period)
    union all
    select post_reactions.user_id, post_reactions.created_at, 'reaction'
    from public.post_reactions
    where post_reactions.created_at >= (select period.starts_at from period)
    union all
    select poll_votes.user_id, poll_votes.created_at, 'vote'
    from public.poll_votes
    where poll_votes.created_at >= (select period.starts_at from period)
  ),
  weeks as (
    select generate_series(
      date_trunc('week', (select period.starts_at from period) at time zone 'America/Sao_Paulo'),
      date_trunc('week', now() at time zone 'America/Sao_Paulo'),
      interval '1 week'
    )::date as week_start
  ),
  weekly_activity as (
    select
      weeks.week_start,
      count(activities.person_id) filter (where activities.activity = 'post') as post_count,
      count(activities.person_id) filter (where activities.activity = 'praise') as praise_count,
      count(activities.person_id) filter (where activities.activity = 'comment') as comment_count,
      count(activities.person_id) filter (where activities.activity = 'reaction') as reaction_count,
      count(activities.person_id) filter (where activities.activity = 'vote') as vote_count,
      count(distinct activities.person_id) as active_people_count
    from weeks
    left join activities
      on date_trunc('week', activities.created_at at time zone 'America/Sao_Paulo')::date = weeks.week_start
    group by weeks.week_start
  ),
  period_praise as (
    select posts.praise_value, coalesce(posts.praised_department, recipients.department) as department
    from public.posts
    left join public.profiles as recipients on recipients.id = posts.praised_user_id
    where posts.kind = 'praise' and posts.created_at >= (select period.starts_at from period)
  )
  select jsonb_build_object(
    'weeks', (
      select coalesce(jsonb_agg(to_jsonb(weekly_activity) order by weekly_activity.week_start), '[]'::jsonb)
      from weekly_activity
    ),
    'active_people_count', (select count(distinct activities.person_id) from activities),
    'praise_by_value', (
      select coalesce(jsonb_agg(jsonb_build_object('praise_value', value_totals.praise_value, 'praise_count', value_totals.praise_count)), '[]'::jsonb)
      from (
        select period_praise.praise_value, count(*) as praise_count
        from period_praise
        group by period_praise.praise_value
      ) as value_totals
    ),
    'praise_by_department', (
      select coalesce(jsonb_agg(jsonb_build_object('department', department_totals.department, 'praise_count', department_totals.praise_count)), '[]'::jsonb)
      from (
        select period_praise.department, count(*) as praise_count
        from period_praise
        group by period_praise.department
      ) as department_totals
    )
  )
  into insights;

  return insights;
end;
$$;

revoke execute on function public.get_hr_insights(integer) from public, anon;
grant execute on function public.get_hr_insights(integer) to authenticated;
