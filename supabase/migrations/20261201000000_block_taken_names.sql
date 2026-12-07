-- People pick their own name on the welcome page, so a name already used by a colleague is refused:
-- otherwise anyone could take an HR person's name and post as them. HR edits and invites are not affected.
create function public.reject_taken_full_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id = (select auth.uid()) and exists (
    select 1
    from public.profiles
    where id <> new.id
      and lower(regexp_replace(btrim(full_name), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(new.full_name), '\s+', ' ', 'g'))
  ) then
    raise exception 'This name is already used by someone else' using errcode = '23505';
  end if;
  return new;
end;
$$;

create trigger on_profile_name_change_reject_taken
  before update of full_name on public.profiles
  for each row
  when (old.full_name is distinct from new.full_name)
  execute function public.reject_taken_full_name();
