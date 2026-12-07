-- The local Supabase serves photos from http://127.0.0.1:54321, so changing the photo failed in development.
-- The browser only loads images from the app's own Supabase (Content-Security-Policy), so the local address
-- never shows up in production.
alter table public.profiles drop constraint profiles_avatar_url_check;

alter table public.profiles
  add constraint profiles_avatar_url_check
    check (
      avatar_url is null
      or avatar_url ~ (
        '^(https://[a-z0-9-]+\.supabase\.co|http://127\.0\.0\.1:54321)/storage/v1/object/public/avatars/'
        || id::text || '/[^/]+$'
      )
    );
