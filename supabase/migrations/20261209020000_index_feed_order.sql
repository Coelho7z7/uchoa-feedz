-- The feed lists pinned posts first and then the newest, so it can read this index in order instead of sorting
-- every post on each page load.
create index posts_is_pinned_created_at_idx on public.posts (is_pinned desc, created_at desc);

-- Praise rankings, the praise page and the day's summary look for one kind of post from a given date.
create index posts_kind_created_at_idx on public.posts (kind, created_at desc);
