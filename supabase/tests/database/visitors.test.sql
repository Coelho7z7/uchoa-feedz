begin;
\ir helpers.psql

select plan(11);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset

insert into public.posts (author_id, body) values (:'ana', 'Post da Ana') returning id as post \gset
insert into public.comments (post_id, author_id, body) values (:'post', :'bruno', 'Comentário do Bruno');
insert into public.post_reactions (post_id, user_id, kind) values (:'post', :'bruno', 'like');
insert into public.feedbacks (author_id, recipient_id, kind, body) values (:'ana', :'bruno', 'recognition', 'Valeu!');
insert into public.notifications (recipient_id, actor_id, kind, post_id) values (:'ana', :'bruno', 'comment', :'post');
insert into public.mood_checkins (user_id, mood) values (:'ana', 3);

select pg_temp.sign_in_as_visitor();

select is_empty($$ select 1 from public.posts $$, 'A visitor who is not signed in sees no posts');
select is_empty($$ select 1 from public.comments $$, 'A visitor sees no comments');
select is_empty($$ select 1 from public.post_reactions $$, 'A visitor sees no reactions');
select is_empty($$ select 1 from public.feedbacks $$, 'A visitor sees no feedback');
select is_empty($$ select 1 from public.notifications $$, 'A visitor sees no notifications');
select is_empty($$ select 1 from public.mood_checkins $$, 'A visitor sees no moods');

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

select * from finish();
rollback;
