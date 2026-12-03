begin;
\ir helpers.psql

select plan(12);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('rh', 'admin') as rh \gset

select pg_temp.sign_in_as(:'ana');

select lives_ok(
  $$ update public.profiles set full_name = 'Ana Souza' where id = auth.uid() $$,
  'A member can change their own name'
);

update public.profiles set full_name = 'Bruno Trocado' where id = :'bruno';
select is(
  (select full_name from public.profiles where id = :'bruno'),
  'bruno',
  'A member cannot change someone else''s name'
);

select throws_ok(
  $$ update public.profiles set role = 'admin' where id = auth.uid() $$,
  '42501', null,
  'A member cannot make themselves HR'
);

select throws_ok(
  $$ update public.profiles set job_title = 'Diretora' where id = auth.uid() $$,
  '42501', null,
  'A member cannot change their own job title'
);

select throws_ok(
  $$ select birth_date from public.profiles $$,
  '42501', null,
  'Birth dates stay hidden, since they reveal people''s ages'
);

select throws_ok(
  format($$ select public.update_profile_as_admin(%L, 'Bruno', null, null, null, null, 'admin') $$, :'bruno'),
  '42501', 'Only admins can edit profiles',
  'A member cannot edit profiles through the HR panel'
);

select is_empty(
  $$ select * from public.get_people_for_admin() $$,
  'A member cannot list the team with HR details'
);

select throws_ok(
  $$ select public.get_hr_insights(4) $$,
  '42501', 'Only HR can see the insights',
  'A member cannot see the HR insights'
);

select throws_ok(
  format($$ select public.remind_announcement_readers(%L) $$, gen_random_uuid()),
  '42501', 'Only HR can send reminders',
  'A member cannot send announcement reminders'
);

select pg_temp.sign_in_as(:'rh');

select public.update_profile_as_admin(:'bruno', 'Bruno Lima', 'Engenheiro', 'engineering', null, null, 'member');
select is(
  (select job_title from public.profiles where id = :'bruno'),
  'Engenheiro',
  'HR can edit someone else''s profile'
);

select throws_ok(
  format($$ select public.update_profile_as_admin(%L, 'RH', null, null, null, null, 'member') $$, :'rh'),
  'P0001', 'Admins cannot remove their own admin role',
  'HR cannot lock themselves out of the panel'
);

select isnt_empty(
  $$ select * from public.get_people_for_admin() $$,
  'HR can list the team'
);

select * from finish();
rollback;
