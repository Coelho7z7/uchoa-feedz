-- People only change their own name, only HR edits the team data, and notifications are private.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

-- Alice and Bruno are members; Helena is HR.
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'alice@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'bruno@test.local'),
  ('44444444-4444-4444-8444-444444444444', 'helena@test.local');

update public.profiles set role = 'admin' where id = '44444444-4444-4444-8444-444444444444';

set local role authenticated;

select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111"}', true);
update public.profiles set full_name = 'Alice Souza' where id = '11111111-1111-4111-8111-111111111111';
select is(
  (select full_name from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'Alice Souza',
  'People can change their own name'
);
update public.profiles set full_name = 'Nome trocado' where id = '22222222-2222-4222-8222-222222222222';
select is(
  (select full_name from public.profiles where id = '22222222-2222-4222-8222-222222222222'),
  'bruno',
  'People cannot change a colleague''s name'
);
select throws_ok(
  $$ update public.profiles set role = 'admin' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501',
  null,
  'People cannot make themselves HR'
);
select throws_ok(
  $$ select public.update_profile_as_admin(
       '22222222-2222-4222-8222-222222222222', 'Bruno', 'Diretor', null, null, null, 'admin') $$,
  '42501',
  null,
  'Only HR can edit the team data'
);

-- Alice praises Bruno, which notifies him.
insert into public.posts (body, kind, praised_user_id, praise_value)
values ('Obrigada pela ajuda na obra!', 'praise', '22222222-2222-4222-8222-222222222222', 'teamwork');
select is_empty(
  $$ select 1 from public.notifications where recipient_id = '22222222-2222-4222-8222-222222222222' $$,
  'People do not see a colleague''s notifications'
);
select throws_ok(
  $$ insert into public.notifications (recipient_id, actor_id, kind)
     values ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'praise') $$,
  '42501',
  null,
  'People cannot create notifications by hand'
);

select set_config('request.jwt.claims', '{"sub": "22222222-2222-4222-8222-222222222222"}', true);
select is(
  (select count(*)::integer from public.notifications where kind = 'praise'),
  1,
  'The praised person is notified'
);

select set_config('request.jwt.claims', '{"sub": "44444444-4444-4444-8444-444444444444"}', true);
select throws_ok(
  $$ select public.update_profile_as_admin(
       '44444444-4444-4444-8444-444444444444', 'Helena', 'Analista de RH', null, null, null, 'member') $$,
  'P0001',
  'Admins cannot remove their own admin role',
  'HR cannot remove their own admin role by accident'
);

select * from finish();
rollback;
