alter table public.posts
  add column image_path text;

-- A post may be just a photo, but text-only posts still need some text.
alter table public.posts
  drop constraint posts_body_check,
  add constraint posts_body_check
    check (char_length(body) <= 2000 and (char_length(body) >= 1 or image_path is not null)),
  -- Images live in a folder named after their uploader, who must be the post's author.
  add constraint posts_image_path_owner_check
    check (image_path is null or split_part(image_path, '/', 1) = author_id::text);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

create policy "Authenticated users can view post images"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'post-images');

create policy "Users can upload post images to their own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can delete their own post images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Admins can delete any post image"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'post-images' and (select public.is_admin()));
