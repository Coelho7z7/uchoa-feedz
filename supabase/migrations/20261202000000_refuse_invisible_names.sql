-- A name made only of spaces and zero-width characters would show up as nobody in the Mural.
alter table public.profiles
  add constraint profiles_full_name_visible_check
  check (btrim(regexp_replace(full_name, '[\u200B-\u200D\u2060\uFEFF]', '', 'g')) <> '') not valid;

-- Zero-width characters inside a name must not make a colleague's name look different from it.
create or replace function public.reject_taken_full_name()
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
      and lower(regexp_replace(btrim(regexp_replace(full_name, '[\u200B-\u200D\u2060\uFEFF]', '', 'g')), '\s+', ' ', 'g'))
        = lower(regexp_replace(btrim(regexp_replace(new.full_name, '[\u200B-\u200D\u2060\uFEFF]', '', 'g')), '\s+', ' ', 'g'))
  ) then
    raise exception 'This name is already used by someone else' using errcode = '23505';
  end if;
  return new;
end;
$$;
