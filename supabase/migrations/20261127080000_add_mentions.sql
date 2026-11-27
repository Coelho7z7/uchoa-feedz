-- The text keeps "@Full Name" as it was written; these columns keep who it pointed to, found by the server when saving.
alter table public.posts
  add column mentioned_user_ids uuid[] not null default '{}' check (cardinality(mentioned_user_ids) <= 10);

alter table public.comments
  add column mentioned_user_ids uuid[] not null default '{}' check (cardinality(mentioned_user_ids) <= 10);

alter table public.notifications
  drop constraint notifications_kind_check,
  add constraint notifications_kind_check
    check (kind in ('praise', 'department_praise', 'comment', 'reaction', 'feedback', 'feedback_reply', 'mention'));

-- Mentioned people are notified, except the author and whoever already gets a more specific notification.
create or replace function public.notify_post_created()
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

  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, new.author_id, 'mention', new.id
  from public.profiles
  where profiles.id = any (new.mentioned_user_ids)
    and profiles.id <> new.author_id
    and profiles.id is distinct from new.praised_user_id
    and (new.praised_department is null or profiles.department is distinct from new.praised_department);
  return new;
end;
$$;

create or replace function public.notify_comment_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  post_author_id uuid;
begin
  select posts.author_id into post_author_id from public.posts where posts.id = new.post_id;

  if post_author_id <> new.author_id then
    insert into public.notifications (recipient_id, actor_id, kind, post_id)
    values (post_author_id, new.author_id, 'comment', new.post_id);
  end if;

  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, new.author_id, 'mention', new.post_id
  from public.profiles
  where profiles.id = any (new.mentioned_user_ids)
    and profiles.id <> new.author_id
    and profiles.id <> post_author_id;
  return new;
end;
$$;
