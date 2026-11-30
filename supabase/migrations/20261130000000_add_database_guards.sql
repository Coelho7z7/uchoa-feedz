-- Authors may update their own posts to edit them, and the update grant on is_pinned exists for HR,
-- so without this guard a member could pin their own post to the top of the feed.
create function public.guard_post_pin()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- No signed-in user means the SQL Editor or the service key, which are already trusted.
  if (select auth.uid()) is not null and not (select public.is_admin()) then
    raise exception 'Only HR can pin or unpin posts' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger on_post_pin_change
  before update of is_pinned on public.posts
  for each row
  when (new.is_pinned is distinct from old.is_pinned)
  execute function public.guard_post_pin();

-- The database dates what people create, so nobody can future-date a post to keep it above the others
-- or backdate activity to skew the HR numbers. The SQL Editor (demo data, for example) keeps the given date.
create function public.stamp_created_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    new.created_at := now();
  end if;
  return new;
end;
$$;

create function public.stamp_new_content()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    new.created_at := now();
    new.edited_at := null;
  end if;
  return new;
end;
$$;

create trigger on_post_insert_stamp
  before insert on public.posts
  for each row execute function public.stamp_new_content();

create trigger on_comment_insert_stamp
  before insert on public.comments
  for each row execute function public.stamp_new_content();

create trigger on_reaction_insert_stamp
  before insert on public.post_reactions
  for each row execute function public.stamp_created_at();

create trigger on_poll_vote_insert_stamp
  before insert on public.poll_votes
  for each row execute function public.stamp_created_at();

create trigger on_feedback_insert_stamp
  before insert on public.feedbacks
  for each row execute function public.stamp_created_at();

create trigger on_feedback_reply_insert_stamp
  before insert on public.feedback_replies
  for each row execute function public.stamp_created_at();

-- Names show up everywhere and drive mentions, so they can't be blank or huge.
-- "not valid" leaves existing rows alone and checks every new or changed name.
alter table public.profiles
  add constraint profiles_full_name_length_check
  check (char_length(btrim(full_name)) between 1 and 120) not valid;

-- An edit notifies each person at most once per post, so toggling mentions on and off can't flood anyone.
create or replace function public.notify_post_edited()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_post_mentions(
    new,
    array(
      select unnest(new.mentioned_user_ids)
      except select unnest(old.mentioned_user_ids)
      except select notifications.recipient_id
        from public.notifications
        where notifications.post_id = new.id and notifications.kind = 'mention'
    )
  );
  return new;
end;
$$;

create or replace function public.notify_comment_edited()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_comment_mentions(
    new,
    array(
      select unnest(new.mentioned_user_ids)
      except select unnest(old.mentioned_user_ids)
      except select notifications.recipient_id
        from public.notifications
        where notifications.post_id = new.post_id and notifications.kind = 'mention'
    )
  );
  return new;
end;
$$;

-- The reaction trigger looks for an earlier notification on every reaction, and deleting a post
-- cascades to its notifications; posts are also filtered by author on profiles and team pages.
create index notifications_post_id_actor_id_idx on public.notifications (post_id, actor_id);
create index posts_author_id_idx on public.posts (author_id);
