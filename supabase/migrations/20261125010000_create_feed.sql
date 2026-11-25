create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index posts_created_at_idx on public.posts (created_at desc);

alter table public.posts enable row level security;

create policy "Authenticated users can view all posts"
  on public.posts for select
  to authenticated
  using (true);

create policy "Users can create their own posts"
  on public.posts for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

create policy "Users can delete their own posts"
  on public.posts for delete
  to authenticated
  using ((select auth.uid()) = author_id);

-- Each person can add several different reactions to the same post, but each kind only once.
create table public.post_reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('like', 'clap', 'love', 'celebrate')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind)
);

alter table public.post_reactions enable row level security;

create policy "Authenticated users can view all reactions"
  on public.post_reactions for select
  to authenticated
  using (true);

create policy "Users can add their own reactions"
  on public.post_reactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can remove their own reactions"
  on public.post_reactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index comments_post_id_created_at_idx on public.comments (post_id, created_at);

alter table public.comments enable row level security;

create policy "Authenticated users can view all comments"
  on public.comments for select
  to authenticated
  using (true);

create policy "Users can create their own comments"
  on public.comments for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

create policy "Users can delete their own comments"
  on public.comments for delete
  to authenticated
  using ((select auth.uid()) = author_id);
