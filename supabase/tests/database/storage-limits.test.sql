begin;
\ir helpers.psql

select plan(5);

select pg_temp.create_person('ana') as ana \gset

select pg_temp.sign_in_as(:'ana');

select lives_ok(
  format(
    $$ insert into storage.objects (bucket_id, name) select 'post-images', %L || '/foto-' || n || '.jpg' from generate_series(1, 30) as n $$,
    :'ana'
  ),
  'A person can upload 30 post images in a day'
);

select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('post-images', %L) $$, :'ana' || '/foto-31.jpg'),
  '42501', null,
  'The 31st post image in a day is refused'
);

select pg_temp.sign_out();
-- The Storage API deletes the row this way when someone removes a file; the test has no files behind the rows.
set local storage.allow_delete_query = 'true';
delete from storage.objects where name = :'ana' || '/foto-1.jpg';
select pg_temp.sign_in_as(:'ana');

select lives_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('post-images', %L) $$, :'ana' || '/foto-31.jpg'),
  'A removed image frees its place'
);

select lives_ok(
  format(
    $$ insert into storage.objects (bucket_id, name) select 'avatars', %L || '/avatar-' || n || '.webp' from generate_series(1, 10) as n $$,
    :'ana'
  ),
  'Avatars have their own limit, so 10 still go through'
);

select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('avatars', %L) $$, :'ana' || '/avatar-11.webp'),
  '42501', null,
  'The 11th avatar in a day is refused'
);

select * from finish();
rollback;
