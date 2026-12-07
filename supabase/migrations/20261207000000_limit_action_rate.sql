-- Anyone signed in can call the API directly with their own token, so the limits live here and not in the app.
-- Each limit is far above what a person does by hand and only stops scripts that flood the feed or people's notifications.
create function public.limit_actions_per_minute()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  actor_column text := tg_argv[0];
  maximum_per_minute integer := tg_argv[1]::integer;
  recent_count integer;
begin
  -- No signed-in user means the SQL Editor or the service key, which are already trusted.
  if (select auth.uid()) is null then
    return new;
  end if;

  execute format(
    'select count(*) from %I.%I where %I = $1 and created_at > now() - interval ''1 minute''',
    tg_table_schema, tg_table_name, actor_column
  )
  into recent_count
  using (select auth.uid());

  if recent_count >= maximum_per_minute then
    -- PostgREST answers PTxxx codes with that HTTP status, so the API replies 429 Too Many Requests.
    raise exception 'Too many actions in a minute' using errcode = 'PT429';
  end if;

  return new;
end;
$$;

create trigger on_post_insert_limit_rate
  before insert on public.posts
  for each row execute function public.limit_actions_per_minute('author_id', '5');

create trigger on_comment_insert_limit_rate
  before insert on public.comments
  for each row execute function public.limit_actions_per_minute('author_id', '20');

create trigger on_reaction_insert_limit_rate
  before insert on public.post_reactions
  for each row execute function public.limit_actions_per_minute('user_id', '60');

create trigger on_poll_vote_insert_limit_rate
  before insert on public.poll_votes
  for each row execute function public.limit_actions_per_minute('user_id', '30');

create trigger on_feedback_insert_limit_rate
  before insert on public.feedbacks
  for each row execute function public.limit_actions_per_minute('author_id', '5');

create trigger on_feedback_reply_insert_limit_rate
  before insert on public.feedback_replies
  for each row execute function public.limit_actions_per_minute('author_id', '20');
