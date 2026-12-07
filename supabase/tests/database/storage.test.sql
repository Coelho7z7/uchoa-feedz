begin;
\ir helpers.psql

select plan(5);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset

select pg_temp.sign_in_as(:'ana');

select lives_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('post-images', %L) $$, :'ana' || '/foto.jpg'),
  'A member can upload a post image to their own folder'
);

select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('post-images', %L) $$, :'bruno' || '/foto.jpg'),
  '42501', null,
  'A member cannot upload a post image to someone else''s folder'
);

select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('post-images', 'foto.jpg') $$,
  '42501', null,
  'A member cannot upload a post image outside a personal folder'
);

select lives_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('avatars', %L) $$, :'ana' || '/avatar.jpg'),
  'A member can upload their own avatar'
);

select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('avatars', %L) $$, :'bruno' || '/avatar.jpg'),
  '42501', null,
  'A member cannot replace someone else''s avatar'
);

select * from finish();
rollback;
