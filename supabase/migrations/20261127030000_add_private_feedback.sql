-- Private feedback is only visible to the person who wrote it and the person who received it, not even to HR.
create table public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('recognition', 'suggestion')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (author_id <> recipient_id)
);

create index feedbacks_recipient_id_created_at_idx on public.feedbacks (recipient_id, created_at desc);
create index feedbacks_author_id_created_at_idx on public.feedbacks (author_id, created_at desc);

alter table public.feedbacks enable row level security;

create policy "People can view feedback they wrote or received"
  on public.feedbacks for select
  to authenticated
  using ((select auth.uid()) in (author_id, recipient_id));

create policy "Users can send their own feedback"
  on public.feedbacks for insert
  to authenticated
  with check ((select auth.uid()) = author_id);
