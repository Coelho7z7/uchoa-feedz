-- Uploads go straight from the browser to Storage, so without a limit a script could fill the project's storage
-- with 5 MB photos. Each person may keep a number of files uploaded in the last 24 hours, far above what anyone posts
-- by hand. Files that were removed, like the photo of a post that failed or a replaced avatar, don't count.
create function public.count_recent_uploads(target_bucket_id text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from storage.objects
  where bucket_id = target_bucket_id
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and created_at > now() - interval '24 hours';
$$;

revoke execute on function public.count_recent_uploads(text) from public, anon;
grant execute on function public.count_recent_uploads(text) to authenticated;

drop policy "Users can upload post images to their own folder" on storage.objects;

create policy "Users can upload post images to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.count_recent_uploads('post-images') < 30
  );

drop policy "Users can upload avatars to their own folder" on storage.objects;

create policy "Users can upload avatars to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.count_recent_uploads('avatars') < 10
  );
