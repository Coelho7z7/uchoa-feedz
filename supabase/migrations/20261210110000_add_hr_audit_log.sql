-- HR can change roles, turn off access and delete what others wrote, so each of these actions leaves a record that
-- nobody can edit or delete through the API, HR included. The database writes it, so the app can't skip it.
create table public.hr_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in (
    'person_invited',
    'profile_updated',
    'access_removed',
    'access_restored',
    'post_deleted',
    'comment_deleted',
    'post_pinned',
    'post_unpinned',
    'announcement_reminded'
  )),
  target_profile_id uuid references public.profiles (id) on delete set null,
  post_id uuid,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index hr_audit_log_created_at_idx on public.hr_audit_log (created_at desc);
create index hr_audit_log_actor_id_idx on public.hr_audit_log (actor_id);
create index hr_audit_log_target_profile_id_idx on public.hr_audit_log (target_profile_id);

alter table public.hr_audit_log enable row level security;

revoke all on public.hr_audit_log from anon, authenticated;
grant select on public.hr_audit_log to authenticated;

create policy "HR reads the audit log"
on public.hr_audit_log for select
to authenticated
using ((select public.is_admin()));

-- Only changes made from an HR session count: the SQL Editor and the service key have no signed-in user.
create function public.log_hr_profile_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changes jsonb;
begin
  if not (select public.is_admin()) then
    return null;
  end if;

  if new.deactivated_at is distinct from old.deactivated_at then
    insert into public.hr_audit_log (actor_id, action, target_profile_id)
    values (
      (select auth.uid()),
      case when new.deactivated_at is null then 'access_restored' else 'access_removed' end,
      new.id
    );
  end if;

  select jsonb_object_agg(field, jsonb_build_object('from', to_jsonb(old) -> field, 'to', to_jsonb(new) -> field))
  into changes
  from unnest(array['full_name', 'job_title', 'department', 'birth_date', 'hire_date', 'role']) as field
  where to_jsonb(old) -> field is distinct from to_jsonb(new) -> field;

  if changes is not null then
    insert into public.hr_audit_log (actor_id, action, target_profile_id, details)
    values ((select auth.uid()), 'profile_updated', new.id, jsonb_build_object('changes', changes));
  end if;

  return null;
end;
$$;

create trigger log_hr_profile_changes
after update on public.profiles
for each row execute function public.log_hr_profile_changes();

create function public.log_hr_post_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    return null;
  end if;

  if tg_op = 'DELETE' then
    if old.author_id = (select auth.uid()) then
      return null;
    end if;

    insert into public.hr_audit_log (actor_id, action, target_profile_id, post_id, details)
    values (
      (select auth.uid()),
      'post_deleted',
      old.author_id,
      old.id,
      jsonb_build_object('kind', old.kind, 'excerpt', left(old.body, 280))
    );
    return null;
  end if;

  if new.is_pinned is distinct from old.is_pinned then
    insert into public.hr_audit_log (actor_id, action, target_profile_id, post_id)
    values (
      (select auth.uid()),
      case when new.is_pinned then 'post_pinned' else 'post_unpinned' end,
      new.author_id,
      new.id
    );
  end if;

  return null;
end;
$$;

create trigger log_hr_post_changes
after update of is_pinned or delete on public.posts
for each row execute function public.log_hr_post_changes();

create function public.log_hr_comment_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.author_id = (select auth.uid()) or not (select public.is_admin()) then
    return null;
  end if;

  -- When HR deletes a post, its comments go with it; the post's own record already covers them.
  if not exists (select 1 from public.posts where id = old.post_id) then
    return null;
  end if;

  insert into public.hr_audit_log (actor_id, action, target_profile_id, post_id, details)
  values (
    (select auth.uid()),
    'comment_deleted',
    old.author_id,
    old.post_id,
    jsonb_build_object('excerpt', left(old.body, 280))
  );
  return null;
end;
$$;

create trigger log_hr_comment_deletion
after delete on public.comments
for each row execute function public.log_hr_comment_deletion();

-- Same as before, plus the record of who sent the reminder.
create or replace function public.remind_announcement_readers(target_post_id uuid)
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
  join public.profiles on profiles.id <> posts.author_id and profiles.deactivated_at is null
  join auth.users on users.id = profiles.id and users.last_sign_in_at is not null
  where posts.id = target_post_id
    and posts.kind = 'announcement'
    and not exists (
      select 1
      from public.announcement_reads
      where announcement_reads.post_id = posts.id and announcement_reads.user_id = profiles.id
    );

  get diagnostics reminded_count = row_count;

  insert into public.hr_audit_log (actor_id, action, post_id, details)
  values ((select auth.uid()), 'announcement_reminded', target_post_id, jsonb_build_object('reminded_count', reminded_count));

  return reminded_count;
end;
$$;

revoke execute on function public.log_hr_profile_changes() from public, anon, authenticated;
revoke execute on function public.log_hr_post_changes() from public, anon, authenticated;
revoke execute on function public.log_hr_comment_deletion() from public, anon, authenticated;
