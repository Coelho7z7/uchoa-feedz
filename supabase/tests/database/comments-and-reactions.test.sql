begin;
\ir helpers.psql

select plan(9);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('rh', 'admin') as rh \gset

insert into public.posts (author_id, body) values (:'bruno', 'Post do Bruno') returning id as post \gset
insert into public.comments (post_id, author_id, body) values (:'post', :'bruno', 'Comentário do Bruno') returning id as bruno_comment \gset
insert into public.post_reactions (post_id, user_id, kind) values (:'post', :'bruno', 'like');

select pg_temp.sign_in_as(:'ana');

select lives_ok(
  format($$ insert into public.comments (post_id, body) values (%L, 'Muito bom!') $$, :'post'),
  'A member can comment on a post'
);

select throws_ok(
  format($$ insert into public.comments (post_id, author_id, body) values (%L, %L, 'Falso') $$, :'post', :'bruno'),
  '42501', null,
  'A member cannot comment in someone else''s name'
);

update public.comments set body = 'Editado pela Ana' where id = :'bruno_comment';
delete from public.comments where id = :'bruno_comment';
select is(
  (select body from public.comments where id = :'bruno_comment'),
  'Comentário do Bruno',
  'A member cannot edit or delete someone else''s comment'
);

select lives_ok(
  format($$ insert into public.post_reactions (post_id, kind) values (%L, 'clap') $$, :'post'),
  'A member can react to a post'
);

select throws_ok(
  format($$ insert into public.post_reactions (post_id, user_id, kind) values (%L, %L, 'love') $$, :'post', :'bruno'),
  '42501', null,
  'A member cannot react in someone else''s name'
);

delete from public.post_reactions where user_id = :'bruno';
select is(
  (select kind from public.post_reactions where user_id = :'bruno'),
  'like',
  'A member cannot remove someone else''s reaction'
);

select pg_temp.sign_in_as(:'rh');

update public.comments set body = 'Editado pelo RH' where id = :'bruno_comment';
select is(
  (select body from public.comments where id = :'bruno_comment'),
  'Comentário do Bruno',
  'HR cannot rewrite someone else''s comment'
);

delete from public.comments where id = :'bruno_comment';
select is_empty(
  format($$ select 1 from public.comments where id = %L $$, :'bruno_comment'),
  'HR can delete anyone''s comment'
);

delete from public.post_reactions where user_id = :'bruno';
select is(
  (select kind from public.post_reactions where user_id = :'bruno'),
  'like',
  'Not even HR can remove someone else''s reaction'
);

select * from finish();
rollback;
