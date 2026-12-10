begin;
\ir helpers.psql

select plan(19);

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

select lives_ok(
  $$ update public.profiles
     set avatar_url = 'http://127.0.0.1:54321/storage/v1/object/public/avatars/' || id || '/photo.webp'
     where id = auth.uid() $$,
  'A member can use a photo from their own folder on the local Supabase'
);

select throws_ok(
  format(
    $$ update public.profiles
       set avatar_url = 'https://project.supabase.co/storage/v1/object/public/avatars/' || %L || '/photo.webp'
       where id = auth.uid() $$,
    :'bruno'
  ),
  '23514', null,
  'A member cannot use a photo from someone else''s folder'
);

select throws_ok(
  $$ update public.profiles
     set avatar_url = 'https://example.com/storage/v1/object/public/avatars/' || id || '/photo.webp'
     where id = auth.uid() $$,
  '23514', null,
  'A member cannot use a photo hosted anywhere else'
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

-- A stolen HR password alone must not be enough: without the authenticator app's code, HR is just a member.
select pg_temp.sign_in_as(:'rh', 'aal1');

select ok(not public.is_admin(), 'HR without the second factor is not treated as HR');

select throws_ok(
  format($$ select public.update_profile_as_admin(%L, 'Bruno', null, null, null, null, 'admin') $$, :'bruno'),
  '42501', 'Only admins can edit profiles',
  'HR without the second factor cannot edit profiles'
);

select is_empty(
  $$ select * from public.get_people_for_admin() $$,
  'HR without the second factor cannot list the team with HR details'
);

select throws_ok(
  $$ insert into public.posts (body, kind) values ('Comunicado', 'announcement') $$,
  '42501', null,
  'HR without the second factor cannot publish an announcement'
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
