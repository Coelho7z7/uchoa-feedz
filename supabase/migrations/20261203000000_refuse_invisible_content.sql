-- What a reader actually sees: look-alike forms unified, invisible characters (formatting marks, zero-width
-- characters, fillers and blank Braille) dropped, spacing collapsed and case ignored. The app drops the same ones.
create function public.canonical_text(raw_text text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(btrim(regexp_replace(
    regexp_replace(
      normalize(raw_text, NFKC),
      '[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯⠀ㅤ︀-️﻿ﾠ]',
      '',
      'g'
    ),
    '\s+',
    ' ',
    'g'
  )));
$$;

-- Text made only of invisible characters would show up as an empty post, comment, option, feedback or name.
-- "not valid" leaves existing rows alone and checks every new or changed one.
alter table public.posts
  add constraint posts_body_visible_check check (body = '' or public.canonical_text(body) <> '') not valid;

alter table public.comments
  add constraint comments_body_visible_check check (public.canonical_text(body) <> '') not valid;

alter table public.poll_options
  add constraint poll_options_label_visible_check check (public.canonical_text(label) <> '') not valid;

alter table public.feedbacks
  add constraint feedbacks_body_visible_check check (public.canonical_text(body) <> '') not valid;

alter table public.feedback_replies
  add constraint feedback_replies_body_visible_check check (public.canonical_text(body) <> '') not valid;

alter table public.profiles
  drop constraint profiles_full_name_visible_check,
  add constraint profiles_full_name_visible_check check (public.canonical_text(full_name) <> '') not valid;

-- Options that only differ by invisible characters or spacing look identical, so they count as the same option.
drop index public.poll_options_post_id_label_key;
create unique index poll_options_post_id_label_key on public.poll_options (post_id, public.canonical_text(label));
