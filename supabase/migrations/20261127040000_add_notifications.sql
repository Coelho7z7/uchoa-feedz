create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('praise', 'department_praise', 'comment', 'reaction', 'feedback')),
  post_id uuid references public.posts (id) on delete cascade,
  feedback_id uuid references public.feedbacks (id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_recipient_id_created_at_idx on public.notifications (recipient_id, created_at desc);

alter table public.notifications enable row level security;

-- Notifications are only created by the triggers below, so people can read them and mark them as read.
create policy "Users can view their own notifications"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = recipient_id);

create policy "Users can mark their own notifications as read"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = recipient_id)
  with check ((select auth.uid()) = recipient_id);

revoke insert, update, delete on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

create function public.notify_post_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind = 'praise' and new.praised_user_id is not null then
    insert into public.notifications (recipient_id, actor_id, kind, post_id)
    values (new.praised_user_id, new.author_id, 'praise', new.id);
  elsif new.kind = 'praise' and new.praised_department is not null then
    insert into public.notifications (recipient_id, actor_id, kind, post_id)
    select profiles.id, new.author_id, 'department_praise', new.id
    from public.profiles
    where profiles.department = new.praised_department and profiles.id <> new.author_id;
  end if;
  return new;
end;
$$;

create trigger on_post_created
  after insert on public.posts
  for each row execute function public.notify_post_created();

create function public.notify_comment_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select posts.author_id, new.author_id, 'comment', new.post_id
  from public.posts
  where posts.id = new.post_id and posts.author_id <> new.author_id;
  return new;
end;
$$;

create trigger on_comment_created
  after insert on public.comments
  for each row execute function public.notify_comment_created();

-- Several reactions from the same person on the same post (or toggling one) notify only once.
create function public.notify_reaction_added()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select posts.author_id, new.user_id, 'reaction', new.post_id
  from public.posts
  where posts.id = new.post_id
    and posts.author_id <> new.user_id
    and not exists (
      select 1
      from public.notifications
      where notifications.kind = 'reaction'
        and notifications.post_id = new.post_id
        and notifications.actor_id = new.user_id
    );
  return new;
end;
$$;

create trigger on_reaction_added
  after insert on public.post_reactions
  for each row execute function public.notify_reaction_added();

create function public.notify_feedback_received()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, kind, feedback_id)
  values (new.recipient_id, new.author_id, 'feedback', new.id);
  return new;
end;
$$;

create trigger on_feedback_received
  after insert on public.feedbacks
  for each row execute function public.notify_feedback_received();

alter publication supabase_realtime add table public.notifications;
