-- Notifications were kept forever. Once read, they only matter for a while, so read notifications older than
-- 90 days are deleted every night. Unread ones stay until the person sees them.
create function public.delete_old_read_notifications()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  deleted_count integer;
begin
  delete from public.notifications
  where read_at is not null and created_at < now() - interval '90 days';

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke execute on function public.delete_old_read_notifications() from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;

-- pg_cron runs on UTC, so 06:30 is 03:30 in Brasília, when nobody is using the app.
select cron.schedule('delete-old-read-notifications', '30 6 * * *', 'select public.delete_old_read_notifications()');
