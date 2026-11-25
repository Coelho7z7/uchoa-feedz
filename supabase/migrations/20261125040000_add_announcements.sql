alter table public.profiles
  add column role text not null default 'member' check (role in ('member', 'admin'));

grant select (role) on public.profiles to authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.posts
  add column is_pinned boolean not null default false;

alter table public.posts
  drop constraint posts_kind_check,
  add constraint posts_kind_check check (kind in ('post', 'praise', 'announcement'));

-- Only HR admins publish announcements and pin posts to the top of the feed.
drop policy "Users can create their own posts" on public.posts;

create policy "Users can create their own posts"
  on public.posts for insert
  to authenticated
  with check (
    (select auth.uid()) = author_id
    and (kind <> 'announcement' or (select public.is_admin()))
    and (not is_pinned or (select public.is_admin()))
  );

-- Admins may only change whether a post is pinned, never its content or author.
revoke update on public.posts from authenticated;
grant update (is_pinned) on public.posts to authenticated;

create policy "Admins can pin and unpin posts"
  on public.posts for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete any post"
  on public.posts for delete
  to authenticated
  using ((select public.is_admin()));
