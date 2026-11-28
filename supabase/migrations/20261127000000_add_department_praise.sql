alter table public.posts
  add column praised_department text check (
    praised_department in (
      'board',
      'engineering',
      'projects',
      'budgeting',
      'planning',
      'procurement',
      'finance',
      'human_resources',
      'sales',
      'marketing',
      'legal',
      'technology',
      'administration',
      'quality_safety'
    )
  );

-- A praise names a company value and exactly one target: a colleague or a whole department.
alter table public.posts
  drop constraint posts_praise_fields_check,
  add constraint posts_praise_fields_check
    check (
      (kind = 'praise') = (praise_value is not null and (praised_user_id is not null or praised_department is not null))
      and (praised_user_id is null or praised_department is null)
    );

create index posts_praised_department_idx on public.posts (praised_department);

-- Praising your own department would be praising yourself, which posts_no_self_praise_check forbids for people.
drop policy "Users can create their own posts" on public.posts;

create policy "Users can create their own posts"
  on public.posts for insert
  to authenticated
  with check (
    (select auth.uid()) = author_id
    and (kind <> 'announcement' or (select public.is_admin()))
    and (not is_pinned or (select public.is_admin()))
    and (
      praised_department is null
      or praised_department is distinct from (select department from public.profiles where id = (select auth.uid()))
    )
  );
