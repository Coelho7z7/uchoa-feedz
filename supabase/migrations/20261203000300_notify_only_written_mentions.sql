-- The app finds mentions in the text, but the mentioned ids can also be sent straight to the API.
-- A person is only notified when "@" plus their name is really in the text, so nobody can be pinged at will.
create or replace function public.notify_post_mentions(post public.posts, mentioned_user_ids uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, post.author_id, 'mention', post.id
  from public.profiles
  where profiles.id = any (mentioned_user_ids)
    and strpos(post.body, '@' || profiles.full_name) > 0
    and profiles.id <> post.author_id
    and profiles.id is distinct from post.praised_user_id
    and (post.praised_department is null or profiles.department is distinct from post.praised_department);
$$;

create or replace function public.notify_comment_mentions(comment public.comments, mentioned_user_ids uuid[])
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
    and strpos(comment.body, '@' || profiles.full_name) > 0
    and profiles.id <> comment.author_id
    and profiles.id <> posts.author_id;
$$;
