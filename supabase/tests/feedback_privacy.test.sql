-- Private feedback is only visible to the person who wrote it and the person who received it, not even to HR.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

-- Alice sends feedback to Bruno. Carla is a colleague outside the conversation and Helena is HR.
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'alice@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'bruno@test.local'),
  ('33333333-3333-4333-8333-333333333333', 'carla@test.local'),
  ('44444444-4444-4444-8444-444444444444', 'helena@test.local');

update public.profiles set role = 'admin' where id = '44444444-4444-4444-8444-444444444444';

insert into public.feedbacks (id, author_id, recipient_id, kind, body) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111',
   '22222222-2222-4222-8222-222222222222', 'suggestion', 'Sugestão só para você');

insert into public.feedback_replies (feedback_id, author_id, body) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '22222222-2222-4222-8222-222222222222', 'Obrigado pela sugestão');

set local role authenticated;

select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111"}', true);
select is(
  (select count(*)::integer from public.feedbacks),
  1,
  'The author sees the feedback they sent'
);

select set_config('request.jwt.claims', '{"sub": "22222222-2222-4222-8222-222222222222"}', true);
select is(
  (select count(*)::integer from public.feedbacks),
  1,
  'The recipient sees the feedback they received'
);
select is(
  (select count(*)::integer from public.feedback_replies),
  1,
  'People in the conversation see its replies'
);

select set_config('request.jwt.claims', '{"sub": "33333333-3333-4333-8333-333333333333"}', true);
select is_empty(
  $$ select 1 from public.feedbacks where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' $$,
  'A colleague outside the conversation does not see the feedback'
);
select is_empty(
  $$ select 1 from public.feedback_replies where feedback_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' $$,
  'A colleague outside the conversation does not see the replies'
);
select throws_ok(
  $$ insert into public.feedback_replies (feedback_id, body) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Posso opinar?') $$,
  '42501',
  null,
  'A colleague outside the conversation cannot reply'
);
select throws_ok(
  $$ insert into public.feedbacks (author_id, recipient_id, kind, body)
     values ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'recognition', 'Falso') $$,
  '42501',
  null,
  'Nobody can send feedback in someone else''s name'
);

select set_config('request.jwt.claims', '{"sub": "44444444-4444-4444-8444-444444444444"}', true);
select is_empty(
  $$ select 1 from public.feedbacks where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' $$,
  'Not even HR sees private feedback'
);

select * from finish();
rollback;
