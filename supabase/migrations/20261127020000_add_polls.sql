alter table public.posts
  drop constraint posts_kind_check,
  add constraint posts_kind_check check (kind in ('post', 'praise', 'announcement', 'poll'));

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  position smallint not null,
  label text not null check (char_length(label) between 1 and 80),
  unique (post_id, position),
  unique (id, post_id)
);

alter table public.poll_options enable row level security;

create policy "Authenticated users can view all poll options"
  on public.poll_options for select
  to authenticated
  using (true);

create policy "Poll authors can add options to their polls"
  on public.poll_options for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.posts
      where posts.id = post_id and posts.author_id = (select auth.uid()) and posts.kind = 'poll'
    )
  );

-- One vote per person per poll; the composite key keeps the option inside the voted poll.
create table public.poll_votes (
  post_id uuid not null references public.posts (id) on delete cascade,
  option_id uuid not null,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id),
  foreign key (option_id, post_id) references public.poll_options (id, post_id) on delete cascade
);

alter table public.poll_votes enable row level security;

create policy "Authenticated users can view all poll votes"
  on public.poll_votes for select
  to authenticated
  using (true);

create policy "Users can cast their own votes"
  on public.poll_votes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can change their own votes"
  on public.poll_votes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can remove their own votes"
  on public.poll_votes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke update on public.poll_votes from authenticated;
grant update (option_id) on public.poll_votes to authenticated;

-- Creates the question and its options in one transaction, as the calling user, so RLS still applies.
create function public.create_poll(question text, option_labels text[])
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_post_id uuid;
begin
  if coalesce(array_length(option_labels, 1), 0) not between 2 and 6 then
    raise exception 'A poll needs between 2 and 6 options' using errcode = '22023';
  end if;

  insert into public.posts (body, kind)
  values (question, 'poll')
  returning id into new_post_id;

  insert into public.poll_options (post_id, position, label)
  select new_post_id, option_position, option_label
  from unnest(option_labels) with ordinality as poll_option (option_label, option_position);

  return new_post_id;
end;
$$;

revoke execute on function public.create_poll(text, text[]) from public, anon;
grant execute on function public.create_poll(text, text[]) to authenticated;

alter publication supabase_realtime add table public.poll_votes;
