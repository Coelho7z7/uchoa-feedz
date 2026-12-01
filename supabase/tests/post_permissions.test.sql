-- Only HR publishes announcements and pins posts, nobody praises themselves, and only authors change what they wrote.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

-- Alice and Bruno are members of Engineering; Helena is HR.
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'alice@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'bruno@test.local'),
  ('44444444-4444-4444-8444-444444444444', 'helena@test.local');

update public.profiles set department = 'engineering'
where id in ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222');
update public.profiles set role = 'admin', department = 'human_resources'
where id = '44444444-4444-4444-8444-444444444444';

set local role authenticated;

select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111"}', true);
select throws_ok(
  $$ insert into public.posts (body, kind) values ('Comunicado falso', 'announcement') $$,
  '42501',
  null,
  'A member cannot publish an announcement'
);
select throws_ok(
  $$ insert into public.posts (body, is_pinned) values ('Olhem para mim', true) $$,
  '42501',
  null,
  'A member cannot publish a pinned post'
);
select lives_ok(
  $$ insert into public.posts (id, body, created_at)
     values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Bom dia, pessoal!', '2099-01-01') $$,
  'A member can publish a regular post'
);
select is(
  (select created_at from public.posts where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
  now(),
  'The database dates new posts, so nobody can future-date one to keep it on top'
);
select throws_ok(
  $$ update public.posts set is_pinned = true where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' $$,
  '42501',
  null,
  'A member cannot pin their own post'
);
select throws_ok(
  $$ insert into public.posts (body, kind, praised_department, praise_value)
     values ('Somos ótimos', 'praise', 'engineering', 'teamwork') $$,
  '42501',
  null,
  'A member cannot praise their own department'
);
select throws_ok(
  $$ insert into public.posts (body, kind, praised_user_id, praise_value)
     values ('Eu mereço', 'praise', '11111111-1111-4111-8111-111111111111', 'attitude') $$,
  '23514',
  null,
  'A member cannot praise themselves'
);

select set_config('request.jwt.claims', '{"sub": "22222222-2222-4222-8222-222222222222"}', true);
update public.posts set body = 'Texto trocado' where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
select is(
  (select body from public.posts where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
  'Bom dia, pessoal!',
  'A colleague cannot edit someone else''s post'
);

select set_config('request.jwt.claims', '{"sub": "44444444-4444-4444-8444-444444444444"}', true);
select throws_ok(
  $$ update public.posts set body = 'Texto trocado' where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' $$,
  '42501',
  null,
  'HR cannot change what someone else wrote'
);
select lives_ok(
  $$ update public.posts set is_pinned = true where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' $$,
  'HR can pin a post'
);

select * from finish();
rollback;
