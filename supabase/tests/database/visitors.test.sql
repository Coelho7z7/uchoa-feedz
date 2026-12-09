begin;
\ir helpers.psql

select plan(12);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset

insert into public.posts (author_id, body) values (:'ana', 'Post da Ana') returning id as post \gset
insert into public.comments (post_id, author_id, body) values (:'post', :'bruno', 'Comentário do Bruno');
insert into public.post_reactions (post_id, user_id, kind) values (:'post', :'bruno', 'like');
insert into public.feedbacks (author_id, recipient_id, kind, body) values (:'ana', :'bruno', 'recognition', 'Valeu!');
insert into public.notifications (recipient_id, actor_id, kind, post_id) values (:'ana', :'bruno', 'comment', :'post');
insert into public.mood_checkins (user_id, mood) values (:'ana', 3);

select pg_temp.sign_in_as_visitor();

select throws_ok($$ select 1 from public.posts $$, '42501', null, 'A visitor who is not signed in cannot read posts');
select throws_ok($$ select 1 from public.comments $$, '42501', null, 'A visitor cannot read comments');
select throws_ok($$ select 1 from public.post_reactions $$, '42501', null, 'A visitor cannot read reactions');
select throws_ok($$ select 1 from public.feedbacks $$, '42501', null, 'A visitor cannot read feedback');
select throws_ok($$ select 1 from public.notifications $$, '42501', null, 'A visitor cannot read notifications');
select throws_ok($$ select 1 from public.mood_checkins $$, '42501', null, 'A visitor cannot read moods');

select throws_ok(
  $$ select full_name, email from public.profiles $$,
  '42501', null,
  'A visitor cannot list the team''s names and e-mails'
);

select throws_ok(
  $$ insert into public.posts (body) values ('Spam') $$,
  '42501', null,
  'A visitor cannot publish'
);

select throws_ok(
  $$ select * from public.get_people_for_admin() $$,
  '42501', null,
  'A visitor cannot call the HR team list'
);

select throws_ok(
  $$ select public.get_hr_insights(4) $$,
  '42501', null,
  'A visitor cannot call the HR insights'
);

select throws_ok(
  $$ select * from public.get_upcoming_celebrations(30) $$,
  '42501', null,
  'A visitor cannot see birthdays and work anniversaries'
);

select pg_temp.sign_out();

-- Realtime sends deletions without checking RLS, so only a missing grant keeps them from visitors.
select is_empty(
  $$ select 1 from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p', 'v') and has_table_privilege('anon', oid, 'select') $$,
  'A visitor has no access to any table, so Realtime sends them nothing'
);

select * from finish();
rollback;
