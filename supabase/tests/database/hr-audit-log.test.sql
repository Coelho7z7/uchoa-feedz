begin;
\ir helpers.psql

select plan(15);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('rh', 'admin') as rh \gset

select pg_temp.sign_in_as(:'ana');
insert into public.posts (body) values ('Post da Ana que o RH vai apagar') returning id as deleted_post \gset
insert into public.posts (body) values ('Post da Ana que fica') returning id as kept_post \gset
insert into public.comments (post_id, body) values (:'deleted_post', 'Comentário que some junto com o post');
update public.profiles set full_name = 'Ana Souza' where id = :'ana';

select pg_temp.sign_in_as(:'bruno');
insert into public.comments (post_id, body) values (:'kept_post', 'Comentário do Bruno') returning id as bruno_comment \gset

select pg_temp.sign_in_as(:'rh');
select public.update_profile_as_admin(:'bruno', 'Bruno Lima', 'Engenheiro', 'engineering', null, null, 'member');
select public.set_access_as_admin(:'bruno', false);
delete from public.posts where id = :'deleted_post';
delete from public.comments where id = :'bruno_comment';
update public.posts set is_pinned = true where id = :'kept_post';
insert into public.posts (body, kind) values ('Comunicado do RH', 'announcement') returning id as announcement \gset
select public.remind_announcement_readers(:'announcement');
insert into public.posts (body) values ('Post do próprio RH') returning id as own_post \gset
delete from public.posts where id = :'own_post';

select pg_temp.sign_out();

select is(
  (select details -> 'changes' -> 'job_title' from public.hr_audit_log where action = 'profile_updated' and target_profile_id = :'bruno'),
  '{"from": null, "to": "Engenheiro"}'::jsonb,
  'Editing a profile records what changed, before and after'
);

select is(
  (select actor_id from public.hr_audit_log where action = 'profile_updated' and target_profile_id = :'bruno'),
  :'rh'::uuid,
  'The record says which HR person made the change'
);

select is(
  (select count(*)::int from public.hr_audit_log where action = 'access_removed' and target_profile_id = :'bruno'),
  1,
  'Turning off someone''s access is recorded'
);

select is(
  (select details ->> 'excerpt' from public.hr_audit_log where action = 'post_deleted' and post_id = :'deleted_post'),
  'Post da Ana que o RH vai apagar',
  'Deleting someone else''s post records what it said'
);

select is(
  (select count(*)::int from public.hr_audit_log where action = 'comment_deleted' and post_id = :'deleted_post'),
  0,
  'Comments that go away with a deleted post are covered by the post''s record'
);

select is(
  (select target_profile_id from public.hr_audit_log where action = 'comment_deleted' and post_id = :'kept_post'),
  :'bruno'::uuid,
  'Deleting someone else''s comment is recorded'
);

select is(
  (select count(*)::int from public.hr_audit_log where action = 'post_pinned' and post_id = :'kept_post'),
  1,
  'Pinning a post is recorded'
);

select is(
  (select (details ->> 'reminded_count')::int from public.hr_audit_log where action = 'announcement_reminded' and post_id = :'announcement'),
  (select count(*)::int from public.notifications where kind = 'announcement_reminder' and post_id = :'announcement'),
  'A reading reminder is recorded with how many people got it'
);

select is(
  (select count(*)::int from public.hr_audit_log where post_id = :'own_post'),
  0,
  'HR deleting their own post is not recorded'
);

select is(
  (select count(*)::int from public.hr_audit_log where target_profile_id = :'ana' and action = 'profile_updated'),
  0,
  'A member changing their own name is not recorded'
);

select pg_temp.sign_in_as(:'rh');

select isnt_empty(
  $$ select * from public.hr_audit_log $$,
  'HR reads the audit log'
);

select throws_ok(
  $$ delete from public.hr_audit_log $$,
  '42501', null,
  'HR cannot delete records from the audit log'
);

select throws_ok(
  $$ insert into public.hr_audit_log (action) values ('person_invited') $$,
  '42501', null,
  'HR cannot write fake records into the audit log'
);

select pg_temp.sign_in_as(:'rh', 'aal1');

select is_empty(
  $$ select * from public.hr_audit_log $$,
  'HR without the second factor cannot read the audit log'
);

select pg_temp.sign_in_as(:'ana');

select is_empty(
  $$ select * from public.hr_audit_log $$,
  'A member cannot read the audit log'
);

select * from finish();
rollback;
