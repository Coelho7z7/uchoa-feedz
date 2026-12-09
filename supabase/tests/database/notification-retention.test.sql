begin;
\ir helpers.psql

select plan(4);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset

insert into public.notifications (recipient_id, actor_id, kind, read_at, created_at) values
  (:'ana', :'bruno', 'feedback', now() - interval '100 days', now() - interval '100 days'),
  (:'ana', :'bruno', 'feedback', null, now() - interval '100 days'),
  (:'ana', :'bruno', 'feedback', now(), now() - interval '10 days');

select pg_temp.sign_in_as(:'ana');

select throws_ok(
  $$ select public.delete_old_read_notifications() $$,
  '42501', null,
  'People cannot run the cleanup themselves'
);

select pg_temp.sign_out();
select public.delete_old_read_notifications();

select is(
  (select count(*)::integer from public.notifications where recipient_id = :'ana' and read_at < now() - interval '90 days'),
  0,
  'Read notifications older than 90 days are deleted'
);

select is(
  (select count(*)::integer from public.notifications where recipient_id = :'ana' and read_at is null),
  1,
  'Unread notifications stay, however old they are'
);

select isnt_empty(
  $$ select 1 from cron.job where jobname = 'delete-old-read-notifications' $$,
  'The cleanup runs every night'
);

select * from finish();
rollback;
