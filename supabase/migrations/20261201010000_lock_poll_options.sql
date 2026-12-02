-- Options are only added together with their poll, inside create_poll, so they can't change after people vote.
-- posts.created_at is stamped with now(), which is the same for every statement of one transaction.
drop policy "Poll authors can add options to their polls" on public.poll_options;

create policy "Poll authors can add options while creating their polls"
  on public.poll_options for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.posts
      where posts.id = post_id
        and posts.author_id = (select auth.uid())
        and posts.kind = 'poll'
        and posts.created_at = now()
    )
  );

create unique index poll_options_post_id_label_key on public.poll_options (post_id, lower(btrim(label)));

-- Checked at commit, after create_poll has added the options, so a poll can't be published without them.
create function public.ensure_poll_has_options()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind = 'poll'
    and (select count(*) from public.poll_options where post_id = new.id) not between 2 and 6
    and exists (select 1 from public.posts where id = new.id) then
    raise exception 'A poll needs between 2 and 6 options' using errcode = '23514';
  end if;
  return null;
end;
$$;

create constraint trigger on_poll_insert_require_options
  after insert on public.posts
  deferrable initially deferred
  for each row
  when (new.kind = 'poll')
  execute function public.ensure_poll_has_options();
