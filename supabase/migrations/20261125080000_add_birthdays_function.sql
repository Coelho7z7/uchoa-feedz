-- Birthdays are shown as day and month only, so the birth year (and the age) stays private.
create function public.get_birthdays()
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
  where birth_date is not null;
$$;

revoke execute on function public.get_birthdays() from public, anon;
grant execute on function public.get_birthdays() to authenticated;
