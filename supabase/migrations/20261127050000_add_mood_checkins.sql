-- One answer per person per day, on the company's calendar (Brasília time).
create table public.mood_checkins (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  checkin_date date not null default (now() at time zone 'America/Sao_Paulo')::date,
  mood smallint not null check (mood between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (user_id, checkin_date)
);

alter table public.mood_checkins enable row level security;

-- Answers are private: people only see their own, and HR only sees averages through get_mood_summary.
create policy "Users can view their own mood check-ins"
  on public.mood_checkins for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can check in for today"
  on public.mood_checkins for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and checkin_date = (now() at time zone 'America/Sao_Paulo')::date
  );

create policy "Users can change today's check-in"
  on public.mood_checkins for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and checkin_date = (now() at time zone 'America/Sao_Paulo')::date
  )
  with check (
    (select auth.uid()) = user_id
    and checkin_date = (now() at time zone 'America/Sao_Paulo')::date
  );

revoke update on public.mood_checkins from authenticated;
grant update (mood) on public.mood_checkins to authenticated;

-- Groups with fewer than 3 people are hidden, so an average never reveals one person's answers.
create function public.get_mood_summary(days_back integer default 30)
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
  select
    profiles.department,
    grouping(profiles.department) = 1,
    count(distinct mood_checkins.user_id),
    count(*),
    round(avg(mood_checkins.mood), 1)
  from public.mood_checkins
  join public.profiles on profiles.id = mood_checkins.user_id
  where (select public.is_admin())
    and mood_checkins.checkin_date > (now() at time zone 'America/Sao_Paulo')::date - days_back
  group by grouping sets ((profiles.department), ())
  having count(distinct mood_checkins.user_id) >= 3;
$$;

revoke execute on function public.get_mood_summary(integer) from public, anon;
grant execute on function public.get_mood_summary(integer) to authenticated;
