begin;
\ir helpers.psql

select plan(14);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('rh', 'admin') as rh \gset
select pg_temp.create_person('rh2', 'admin') as rh2 \gset

update public.profiles set department = 'engineering', birth_date = '1990-03-15' where id in (:'ana', :'bruno');
insert into auth.sessions (id, user_id) values (gen_random_uuid(), :'bruno');

select pg_temp.sign_in_as(:'ana');

select throws_ok(
  format($$ select public.set_access_as_admin(%L, false) $$, :'bruno'),
  '42501', 'Only admins can turn access on or off',
  'A member cannot turn off a colleague''s access'
);

select pg_temp.sign_in_as(:'rh');

select throws_ok(
  format($$ select public.set_access_as_admin(%L, false) $$, :'rh'),
  'P0001', 'Admins cannot turn off their own access',
  'HR cannot lock themselves out of the app'
);

select throws_ok(
  format($$ select public.set_access_as_admin(%L, false) $$, gen_random_uuid()),
  'P0002', 'Person not found',
  'Turning off the access of someone who does not exist fails'
);

select lives_ok(
  format($$ select public.set_access_as_admin(%L, false) $$, :'bruno'),
  'HR can turn off a colleague''s access'
);

select isnt(
  (select deactivated_at from public.profiles where id = :'bruno'),
  null,
  'The profile records when the access was turned off'
);

select is(
  (select deactivated_at is not null from public.get_people_for_admin() where id = :'bruno'),
  true,
  'HR sees who no longer has access'
);

select is_empty(
  format($$ select 1 from public.get_birthdays() where profile_id = %L $$, :'bruno'),
  'Someone who left is no longer in the birthdays'
);

select pg_temp.sign_out();

select ok(
  (select banned_until > now() + interval '50 years' from auth.users where id = :'bruno'),
  'Auth refuses to sign in someone whose access was turned off'
);

select is_empty(
  format($$ select 1 from auth.sessions where user_id = %L $$, :'bruno'),
  'The sessions already open are ended'
);

select pg_temp.sign_in_as(:'rh');
select public.set_access_as_admin(:'rh2', false);
select pg_temp.sign_in_as(:'rh2');

select is(
  public.is_admin(),
  false,
  'An HR person whose access was turned off loses the panel at once'
);

select pg_temp.sign_in_as(:'rh');
insert into public.posts (body, kind, praised_department, praise_value)
values ('Obrigado, engenharia!', 'praise', 'engineering', 'teamwork');
select pg_temp.sign_out();

select results_eq(
  format(
    $$ select recipient_id from public.notifications where kind = 'department_praise' and recipient_id in (%L, %L) $$,
    :'ana', :'bruno'
  ),
  array[:'ana'::uuid],
  'A department praise only notifies the people who still work there'
);

insert into public.posts (author_id, body, kind) values (:'rh', 'Comunicado', 'announcement') returning id as announcement \gset
select pg_temp.sign_in_as(:'rh');

select public.remind_announcement_readers(:'announcement');
select pg_temp.sign_out();

select results_eq(
  format(
    $$ select recipient_id from public.notifications where kind = 'announcement_reminder' and recipient_id in (%L, %L, %L) $$,
    :'ana', :'bruno', :'rh2'
  ),
  array[:'ana'::uuid],
  'Reminders skip people who left'
);

select pg_temp.sign_in_as(:'rh');
select public.set_access_as_admin(:'bruno', true);

select is(
  (select deactivated_at from public.profiles where id = :'bruno'),
  null,
  'HR can give the access back'
);

select pg_temp.sign_out();

select is(
  (select banned_until from auth.users where id = :'bruno'),
  null,
  'Someone whose access was given back can sign in again'
);

select * from finish();
rollback;
