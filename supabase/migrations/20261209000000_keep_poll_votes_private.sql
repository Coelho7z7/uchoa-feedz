-- The app only shows how many people chose each option, so people vote expecting nobody to know their choice.
-- Each person now reads only their own vote, and everyone reads the totals through get_poll_results.
drop policy "Authenticated users can view all poll votes" on public.poll_votes;

create policy "Users can view their own votes"
  on public.poll_votes for select
  to authenticated
  using ((select auth.uid()) = user_id);

create function public.get_poll_results(target_post_ids uuid[])
returns table (
  option_id uuid,
  vote_count bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select poll_votes.option_id, count(*)
  from public.poll_votes
  where poll_votes.post_id = any (target_post_ids)
  group by poll_votes.option_id;
$$;

revoke execute on function public.get_poll_results(uuid[]) from public, anon;
grant execute on function public.get_poll_results(uuid[]) to authenticated;

-- Realtime sends deletions to every subscriber without checking RLS, and a removed vote's key names the voter.
alter publication supabase_realtime drop table public.poll_votes;
