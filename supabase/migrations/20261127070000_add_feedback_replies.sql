-- Replies stay as private as the feedback itself: only its author and its recipient can read or write them.
create table public.feedback_replies (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedbacks (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index feedback_replies_feedback_id_created_at_idx on public.feedback_replies (feedback_id, created_at);

alter table public.feedback_replies enable row level security;

create policy "People in a feedback can view its replies"
  on public.feedback_replies for select
  to authenticated
  using (
    exists (
      select 1
      from public.feedbacks
      where feedbacks.id = feedback_id and (select auth.uid()) in (feedbacks.author_id, feedbacks.recipient_id)
    )
  );

create policy "People in a feedback can reply to it"
  on public.feedback_replies for insert
  to authenticated
  with check (
    (select auth.uid()) = author_id
    and exists (
      select 1
      from public.feedbacks
      where feedbacks.id = feedback_id and (select auth.uid()) in (feedbacks.author_id, feedbacks.recipient_id)
    )
  );

alter table public.notifications
  drop constraint notifications_kind_check,
  add constraint notifications_kind_check
    check (kind in ('praise', 'department_praise', 'comment', 'reaction', 'feedback', 'feedback_reply'));

-- A reply notifies the other person in the conversation.
create function public.notify_feedback_reply()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, kind, feedback_id)
  select
    case when feedbacks.author_id = new.author_id then feedbacks.recipient_id else feedbacks.author_id end,
    new.author_id,
    'feedback_reply',
    new.feedback_id
  from public.feedbacks
  where feedbacks.id = new.feedback_id;
  return new;
end;
$$;

create trigger on_feedback_reply_created
  after insert on public.feedback_replies
  for each row execute function public.notify_feedback_reply();
