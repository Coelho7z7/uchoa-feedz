begin;
\ir helpers.psql

select plan(9);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset

select pg_temp.sign_in_as(:'ana');
select public.create_poll('Pizza ou churrasco?', array['Pizza', 'Churrasco']) as poll \gset
select id as pizza from public.poll_options where post_id = :'poll' and label = 'Pizza' \gset
select id as barbecue from public.poll_options where post_id = :'poll' and label = 'Churrasco' \gset

select throws_ok(
  $$ select public.create_poll('Só uma opção?', array['Sim']) $$,
  '22023', 'A poll needs between 2 and 6 options',
  'A poll needs at least two options'
);

select pg_temp.sign_in_as(:'bruno');

select lives_ok(
  format($$ insert into public.poll_votes (post_id, option_id) values (%L, %L) $$, :'poll', :'pizza'),
  'A member can vote in a poll'
);

select throws_ok(
  format($$ insert into public.poll_votes (post_id, option_id, user_id) values (%L, %L, %L) $$, :'poll', :'barbecue', :'ana'),
  '42501', null,
  'A member cannot vote in someone else''s name'
);

select throws_ok(
  format($$ insert into public.poll_options (post_id, position, label) values (%L, 3, 'Sushi') $$, :'poll'),
  '42501', null,
  'A member cannot add options to someone else''s poll'
);

select pg_temp.sign_in_as(:'ana');

select is_empty(
  format($$ select 1 from public.poll_votes where user_id = %L $$, :'bruno'),
  'A member cannot see how someone else voted'
);

select results_eq(
  format($$ select option_id, vote_count from public.get_poll_results(array[%L]::uuid[]) $$, :'poll'),
  format($$ values (%L::uuid, 1::bigint) $$, :'pizza'),
  'Everyone sees how many votes each option has'
);

update public.poll_votes set option_id = :'barbecue' where user_id = :'bruno';
delete from public.poll_votes where user_id = :'bruno';
select pg_temp.sign_out();

select is(
  (select option_id from public.poll_votes where user_id = :'bruno'),
  :'pizza'::uuid,
  'A member cannot change or remove someone else''s vote'
);

select pg_temp.sign_in_as_visitor();

select throws_ok(
  format($$ select public.get_poll_results(array[%L]::uuid[]) $$, :'poll'),
  '42501', null,
  'A visitor cannot see poll results'
);

select pg_temp.sign_out();

select is_empty(
  $$ select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'poll_votes' $$,
  'Votes are not sent through Realtime, whose deletions would name the voter'
);

select * from finish();
rollback;
