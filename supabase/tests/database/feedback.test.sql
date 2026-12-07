begin;
\ir helpers.psql

select plan(9);

select pg_temp.create_person('ana') as ana \gset
select pg_temp.create_person('bruno') as bruno \gset
select pg_temp.create_person('carla') as carla \gset
select pg_temp.create_person('rh', 'admin') as rh \gset

insert into public.feedbacks (author_id, recipient_id, kind, body)
values (:'bruno', :'carla', 'suggestion', 'Feedback do Bruno para a Carla')
returning id as feedback \gset
insert into public.feedback_replies (feedback_id, author_id, body) values (:'feedback', :'carla', 'Obrigada!');

select pg_temp.sign_in_as(:'carla');

select isnt_empty(
  format($$ select 1 from public.feedbacks where id = %L $$, :'feedback'),
  'The recipient sees the feedback'
);

select pg_temp.sign_in_as(:'ana');

select is_empty(
  format($$ select 1 from public.feedbacks where id = %L $$, :'feedback'),
  'Someone outside the feedback cannot see it'
);

select is_empty(
  format($$ select 1 from public.feedback_replies where feedback_id = %L $$, :'feedback'),
  'Someone outside the feedback cannot see its replies'
);

select throws_ok(
  format($$ insert into public.feedback_replies (feedback_id, body) values (%L, 'Me meti') $$, :'feedback'),
  '42501', null,
  'Someone outside the feedback cannot reply to it'
);

select throws_ok(
  format($$ insert into public.feedbacks (author_id, recipient_id, kind, body) values (%L, %L, 'suggestion', 'Falso') $$, :'bruno', :'carla'),
  '42501', null,
  'A member cannot send feedback in someone else''s name'
);

select pg_temp.sign_in_as(:'rh');

select is_empty(
  format($$ select 1 from public.feedbacks where id = %L $$, :'feedback'),
  'Feedback is private even from HR'
);

select pg_temp.sign_in_as(:'bruno');

select isnt_empty(
  format($$ select 1 from public.feedback_replies where feedback_id = %L $$, :'feedback'),
  'The author sees the replies to their feedback'
);

update public.feedbacks set body = 'Mudei de ideia' where id = :'feedback';
select is(
  (select body from public.feedbacks where id = :'feedback'),
  'Feedback do Bruno para a Carla',
  'The author cannot rewrite feedback once it is sent'
);

delete from public.feedbacks where id = :'feedback';
select isnt_empty(
  format($$ select 1 from public.feedbacks where id = %L $$, :'feedback'),
  'The author cannot take feedback back once it is sent'
);

select * from finish();
rollback;
