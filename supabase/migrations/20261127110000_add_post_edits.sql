-- Authors can fix what they wrote. Admins still only pin posts: the guard below keeps them from changing anyone
-- else's words. Poll questions stay as they are, since people already voted on them.
alter table public.posts add column edited_at timestamptz;
alter table public.comments add column edited_at timestamptz;

grant update (body, mentioned_user_ids) on public.posts to authenticated;

create policy "Authors can edit their own posts except polls"
  on public.posts for update
  to authenticated
  using ((select auth.uid()) = author_id and kind <> 'poll')
  with check ((select auth.uid()) = author_id and kind <> 'poll');

revoke update on public.comments from authenticated;
grant update (body, mentioned_user_ids) on public.comments to authenticated;

create policy "Authors can edit their own comments"
  on public.comments for update
  to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

create function public.mark_content_edited()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.body is distinct from old.body or new.mentioned_user_ids is distinct from old.mentioned_user_ids then
    -- No signed-in user means the SQL Editor or the service key, which are already trusted.
    if (select auth.uid()) is not null and (select auth.uid()) <> old.author_id then
      raise exception 'Only the author can change what was written' using errcode = '42501';
    end if;
    new.edited_at := now();
  end if;
  return new;
end;
$$;

create trigger on_post_edit
  before update on public.posts
  for each row execute function public.mark_content_edited();

create trigger on_comment_edit
  before update on public.comments
  for each row execute function public.mark_content_edited();

-- Who a mention notifies, shared by new and edited posts and comments.
create function public.notify_post_mentions(post public.posts, mentioned_user_ids uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, post.author_id, 'mention', post.id
  from public.profiles
  where profiles.id = any (mentioned_user_ids)
    and profiles.id <> post.author_id
    and profiles.id is distinct from post.praised_user_id
    and (post.praised_department is null or profiles.department is distinct from post.praised_department);
$$;

create function public.notify_comment_mentions(comment public.comments, mentioned_user_ids uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, comment.author_id, 'mention', comment.post_id
  from public.profiles
  join public.posts on posts.id = comment.post_id
  where profiles.id = any (mentioned_user_ids)
    and profiles.id <> comment.author_id
    and profiles.id <> posts.author_id;
$$;

revoke execute on function public.notify_post_mentions(public.posts, uuid[]) from public, anon, authenticated;
revoke execute on function public.notify_comment_mentions(public.comments, uuid[]) from public, anon, authenticated;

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

  perform public.notify_post_mentions(new, new.mentioned_user_ids);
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

  perform public.notify_comment_mentions(new, new.mentioned_user_ids);
  return new;
end;
$$;

-- An edit only notifies the people it newly mentions.
create function public.notify_post_edited()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_post_mentions(
    new,
    array(select unnest(new.mentioned_user_ids) except select unnest(old.mentioned_user_ids))
  );
  return new;
end;
$$;

create function public.notify_comment_edited()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_comment_mentions(
    new,
    array(select unnest(new.mentioned_user_ids) except select unnest(old.mentioned_user_ids))
  );
  return new;
end;
$$;

create trigger on_post_edited
  after update of mentioned_user_ids on public.posts
  for each row execute function public.notify_post_edited();

create trigger on_comment_edited
  after update of mentioned_user_ids on public.comments
  for each row execute function public.notify_comment_edited();
