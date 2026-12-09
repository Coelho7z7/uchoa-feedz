begin;
\ir helpers.psql

select plan(17);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('rh', 'admin') as rh \gset
update public.profiles set department = 'engineering' where id = :'ana';

insert into public.posts (author_id, body) values (:'bruno', 'Post do Bruno') returning id as bruno_post \gset

select pg_temp.sign_in_as(:'ana');

select lives_ok(
  $$ insert into public.posts (body) values ('Bom dia, equipe!') $$,
  'A member can publish a post'
);

select throws_ok(
  format($$ insert into public.posts (author_id, body) values (%L, 'Falso') $$, :'bruno'),
  '42501', null,
  'A member cannot publish in someone else''s name'
);

select throws_ok(
  $$ insert into public.posts (body, kind) values ('Comunicado falso', 'announcement') $$,
  '42501', null,
  'A member cannot publish an announcement'
);

select throws_ok(
  $$ insert into public.posts (body, is_pinned) values ('Me fixa', true) $$,
  '42501', null,
  'A member cannot publish a pinned post'
);

select throws_ok(
  $$ update public.posts set is_pinned = true where author_id = auth.uid() $$,
  '42501', 'Only HR can pin or unpin posts',
  'A member cannot pin their own post'
);

select throws_ok(
  format($$ update public.posts set author_id = %L where author_id = auth.uid() $$, :'bruno'),
  '42501', null,
  'A member cannot hand their post to someone else'
);

select throws_ok(
  $$ insert into public.posts (body, kind, praise_value, praised_department)
     values ('Nós somos ótimos', 'praise', 'teamwork', 'engineering') $$,
  '42501', null,
  'A member cannot praise their own department'
);

select throws_ok(
  format($$ insert into public.posts (body, kind, praise_value, praised_user_id)
     values ('Eu mereço', 'praise', 'attitude', %L) $$, :'ana'),
  '23514', null,
  'A member cannot praise themselves'
);

insert into public.posts (body, created_at) values ('Do futuro', '2099-01-01');
select is(
  (select created_at from public.posts where body = 'Do futuro'),
  now(),
  'The database dates new posts, so nobody can future-date one to keep it on top'
);

update public.posts set body = 'Editado pela Ana' where id = :'bruno_post';
delete from public.posts where id = :'bruno_post';
select is(
  (select body from public.posts where id = :'bruno_post'),
  'Post do Bruno',
  'A member cannot edit or delete someone else''s post'
);

select public.create_poll('Pizza ou churrasco?', array['Pizza', 'Churrasco']) as ana_poll \gset
update public.posts set body = 'Pergunta trocada' where id = :'ana_poll';
select is(
  (select body from public.posts where id = :'ana_poll'),
  'Pizza ou churrasco?',
  'Nobody can reword a poll after people may have voted'
);

select lives_ok(
  $$ update public.posts set body = 'Bom dia, equipe! (editado)' where body = 'Bom dia, equipe!' $$,
  'A member can edit their own post'
);

insert into public.posts (body, kind, praise_value, praised_user_id)
  values ('Obrigada pela ajuda na obra!', 'praise', 'teamwork', :'bruno');

select pg_temp.sign_in_as(:'bruno');

select is(
  (select count(*)::integer from public.notifications where kind = 'praise' and actor_id = :'ana'),
  1,
  'The praised person is notified'
);

select pg_temp.sign_in_as(:'rh');

select lives_ok(
  $$ insert into public.posts (body, kind) values ('Reunião geral sexta', 'announcement') $$,
  'HR can publish an announcement'
);

select lives_ok(
  format($$ update public.posts set is_pinned = true where id = %L $$, :'bruno_post'),
  'HR can pin anyone''s post'
);

select throws_ok(
  format($$ update public.posts set body = 'Editado pelo RH' where id = %L $$, :'bruno_post'),
  '42501', 'Only the author can change what was written',
  'HR can pin a post but not rewrite it'
);

delete from public.posts where id = :'bruno_post';
select is_empty(
  format($$ select 1 from public.posts where id = %L $$, :'bruno_post'),
  'HR can delete anyone''s post'
);

select * from finish();
rollback;
