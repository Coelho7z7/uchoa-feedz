alter table public.posts
  add column kind text not null default 'post',
  add column praised_user_id uuid references public.profiles (id) on delete cascade,
  add column praise_value text;

alter table public.posts
  add constraint posts_kind_check check (kind in ('post', 'praise')),
  add constraint posts_praise_value_check
    check (praise_value in ('teamwork', 'commitment', 'quality', 'safety', 'innovation', 'attitude')),
  -- A praise always names a colleague and a company value; a regular post never does.
  add constraint posts_praise_fields_check
    check ((kind = 'praise') = (praised_user_id is not null and praise_value is not null)),
  add constraint posts_no_self_praise_check check (praised_user_id <> author_id);

create index posts_praised_user_id_idx on public.posts (praised_user_id);
