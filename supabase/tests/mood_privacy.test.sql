-- Mood answers are private: people only see their own, and HR only sees averages of groups with 3 or more people.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

-- Alice, Bruno and Carla are in Legal; Helena is HR.
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'alice@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'bruno@test.local'),
  ('33333333-3333-4333-8333-333333333333', 'carla@test.local'),
  ('44444444-4444-4444-8444-444444444444', 'helena@test.local');

update public.profiles set department = 'legal'
where id in (
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222',
  '33333333-3333-4333-8333-333333333333'
);
update public.profiles set role = 'admin', department = 'human_resources'
where id = '44444444-4444-4444-8444-444444444444';

insert into public.mood_checkins (user_id, mood) values
  ('11111111-1111-4111-8111-111111111111', 2),
  ('22222222-2222-4222-8222-222222222222', 4);

set local role authenticated;

select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111"}', true);
select is(
  (select count(*)::integer from public.mood_checkins),
  1,
  'People see their own answer'
);
select is_empty(
  $$ select 1 from public.mood_checkins where user_id = '22222222-2222-4222-8222-222222222222' $$,
  'People do not see a colleague''s answer'
);
select throws_ok(
  $$ insert into public.mood_checkins (checkin_date, mood) values (current_date - 7, 5) $$,
  '42501',
  null,
  'People cannot answer for another day'
);
select is_empty(
  $$ select 1 from public.get_mood_summary() $$,
  'Only HR sees the mood summary'
);

select set_config('request.jwt.claims', '{"sub": "44444444-4444-4444-8444-444444444444"}', true);
select is_empty(
  $$ select 1 from public.get_mood_summary() where department = 'legal' $$,
  'HR does not see the average of a group with fewer than 3 people'
);

reset role;
insert into public.mood_checkins (user_id, mood) values ('33333333-3333-4333-8333-333333333333', 3);
set local role authenticated;

select results_eq(
  $$ select people_count::integer, average_mood from public.get_mood_summary() where department = 'legal' $$,
  $$ values (3, 3.0) $$,
  'HR sees the average once the group has 3 people'
);

select * from finish();
rollback;
