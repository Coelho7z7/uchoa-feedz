begin;
\ir helpers.psql

select plan(7);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset

insert into public.posts (author_id, body) values (:'bruno', 'Post do Bruno') returning id as post \gset

select pg_temp.sign_in_as(:'ana');

-- Inside one transaction now() never moves, so every row below counts as created in the same minute.
select lives_ok(
  $$ insert into public.posts (body) select 'Post ' || n from generate_series(1, 5) as n $$,
  'A person can publish 5 posts in a minute'
);

select throws_ok(
  $$ insert into public.posts (body) values ('Sexto post') $$,
  'PT429', 'Too many actions in a minute',
  'The 6th post in a minute is refused'
);

select lives_ok(
  format($$ insert into public.comments (post_id, body) select %L, 'Comentário ' || n from generate_series(1, 20) as n $$, :'post'),
  'Posts and comments have separate limits, so 20 comments still go through'
);

select throws_ok(
  format($$ insert into public.comments (post_id, body) values (%L, 'Mais um') $$, :'post'),
  'PT429', 'Too many actions in a minute',
  'The 21st comment in a minute is refused'
);

select pg_temp.sign_in_as(:'bruno');

select lives_ok(
  $$ insert into public.posts (body) values ('Bruno ainda pode postar') $$,
  'One person reaching the limit does not block anyone else'
);

select throws_ok(
  format($$ insert into public.feedbacks (recipient_id, kind, body) select %L, 'recognition', 'Valeu ' || n from generate_series(1, 6) as n $$, :'ana'),
  'PT429', 'Too many actions in a minute',
  'Feedback is limited too'
);

select pg_temp.sign_out();

select lives_ok(
  format($$ insert into public.posts (author_id, body) select %L, 'Demo ' || n from generate_series(1, 10) as n $$, :'ana'),
  'The SQL Editor, used for demo data, has no limit'
);

select * from finish();
rollback;
