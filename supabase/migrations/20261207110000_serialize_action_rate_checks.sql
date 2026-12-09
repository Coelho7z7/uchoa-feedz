-- Requests sent at the same moment each counted the rows before any of them was saved, so a burst could go past
-- the limit. Each person's inserts into one table now wait for each other, and every count sees the rows before it.
create or replace function public.limit_actions_per_minute()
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

  perform pg_advisory_xact_lock(hashtext(tg_table_name), hashtext((select auth.uid())::text));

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
