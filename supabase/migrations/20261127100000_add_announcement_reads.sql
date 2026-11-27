-- People confirm they read an announcement. HR sees every confirmation and can remind whoever is missing;
-- everyone else only sees their own.
create table public.announcement_reads (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  confirmed_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.announcement_reads enable row level security;

create policy "People see their own confirmations and HR sees all"
  on public.announcement_reads for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

create policy "People confirm announcements for themselves"
  on public.announcement_reads for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.posts where posts.id = post_id and posts.kind = 'announcement')
  );

alter table public.notifications
  drop constraint notifications_kind_check,
  add constraint notifications_kind_check
    check (kind in ('praise', 'department_praise', 'comment', 'reaction', 'feedback', 'feedback_reply', 'mention', 'announcement_reminder'));

-- Reminds everyone who has signed in and hasn't confirmed yet, except the author. Returns how many were reminded.
create function public.remind_announcement_readers(target_post_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  reminded_count integer;
begin
  if not public.is_admin() then
    raise exception 'Only HR can send reminders' using errcode = '42501';
  end if;

  insert into public.notifications (recipient_id, actor_id, kind, post_id)
  select profiles.id, (select auth.uid()), 'announcement_reminder', posts.id
  from public.posts
  join public.profiles on profiles.id <> posts.author_id
  join auth.users on users.id = profiles.id and users.last_sign_in_at is not null
  where posts.id = target_post_id
    and posts.kind = 'announcement'
    and not exists (
      select 1
      from public.announcement_reads
      where announcement_reads.post_id = posts.id and announcement_reads.user_id = profiles.id
    );

  get diagnostics reminded_count = row_count;
  return reminded_count;
end;
$$;

revoke execute on function public.remind_announcement_readers(uuid) from public, anon;
grant execute on function public.remind_announcement_readers(uuid) to authenticated;
