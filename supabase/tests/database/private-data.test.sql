begin;
\ir helpers.psql

select plan(16);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('carla') as carla \gset
select pg_temp.create_person('rh', 'admin') as rh \gset
-- Legal has nobody in the demo data, so the mood averages below only count these three people.
update public.profiles set department = 'legal' where id in (:'ana', :'bruno', :'carla');

insert into public.notifications (recipient_id, actor_id, kind) values (:'bruno', :'carla', 'comment') returning id as notification \gset
insert into public.mood_checkins (user_id, mood) values (:'bruno', 2);
insert into public.posts (author_id, body, kind) values (:'rh', 'Reunião geral sexta', 'announcement') returning id as announcement \gset
insert into public.posts (author_id, body) values (:'rh', 'Post comum') returning id as regular_post \gset
insert into public.announcement_reads (post_id, user_id) values (:'announcement', :'bruno');

select pg_temp.sign_in_as(:'ana');

select is_empty(
  format($$ select 1 from public.notifications where id = %L $$, :'notification'),
  'A member cannot see someone else''s notifications'
);

update public.notifications set read_at = now() where id = :'notification';
select pg_temp.sign_out();
select is(
  (select read_at from public.notifications where id = :'notification'),
  null,
  'A member cannot mark someone else''s notification as read'
);
select pg_temp.sign_in_as(:'ana');

select throws_ok(
  format($$ insert into public.notifications (recipient_id, actor_id, kind) values (%L, %L, 'praise') $$, :'bruno', :'ana'),
  '42501', null,
  'Only the database creates notifications, so nobody can fake one'
);

select is_empty(
  format($$ select 1 from public.mood_checkins where user_id = %L $$, :'bruno'),
  'A member cannot see someone else''s mood'
);

select lives_ok(
  $$ insert into public.mood_checkins (mood) values (4) $$,
  'A member can share today''s mood'
);

select throws_ok(
  $$ insert into public.mood_checkins (mood, checkin_date) values (5, current_date - 1) $$,
  '42501', null,
  'A member cannot fill in a mood for another day'
);

select throws_ok(
  format($$ insert into public.mood_checkins (user_id, mood) values (%L, 1) $$, :'carla'),
  '42501', null,
  'A member cannot share a mood in someone else''s name'
);

select lives_ok(
  format($$ insert into public.announcement_reads (post_id) values (%L) $$, :'announcement'),
  'A member can confirm they read an announcement'
);

select throws_ok(
  format($$ insert into public.announcement_reads (post_id, user_id) values (%L, %L) $$, :'announcement', :'carla'),
  '42501', null,
  'A member cannot confirm an announcement for someone else'
);

select throws_ok(
  format($$ insert into public.announcement_reads (post_id) values (%L) $$, :'regular_post'),
  '42501', null,
  'Only announcements can be confirmed'
);

select is_empty(
  $$ select 1 from public.announcement_reads where user_id <> auth.uid() $$,
  'A member only sees their own announcement confirmations'
);

select is_empty(
  $$ select 1 from public.get_mood_summary() $$,
  'A member cannot see the mood summary'
);

select pg_temp.sign_in_as(:'rh');

select is_empty(
  format($$ select 1 from public.mood_checkins where user_id = %L $$, :'bruno'),
  'Not even HR sees one person''s mood, only the department averages'
);

select is(
  (select count(*) from public.announcement_reads where post_id = :'announcement'),
  2::bigint,
  'HR sees who confirmed each announcement'
);

select is_empty(
  $$ select 1 from public.get_mood_summary() where department = 'legal' $$,
  'HR does not see the average of a department with fewer than 3 people, who could be told apart'
);

select pg_temp.sign_out();
insert into public.mood_checkins (user_id, mood) values (:'carla', 3);
select pg_temp.sign_in_as(:'rh');

select results_eq(
  $$ select people_count::integer, average_mood from public.get_mood_summary() where department = 'legal' $$,
  $$ values (3, 3.0) $$,
  'HR sees the average once the department has 3 people'
);

select * from finish();
rollback;
