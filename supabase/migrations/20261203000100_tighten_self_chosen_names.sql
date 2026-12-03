-- People choose their own name on the welcome page. So no one can pass as a colleague, a self-chosen name uses
-- only Latin letters, spaces, hyphens and apostrophes (no look-alike letters from other alphabets), and it can't
-- match a colleague's name once invisible characters, spacing and case are set aside. HR may still edit names.
create or replace function public.reject_taken_full_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id is distinct from (select auth.uid()) then
    return new;
  end if;

  if new.full_name !~ '^[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ''’ .-]+$' or new.full_name !~ '[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]' then
    raise exception 'A name may only use letters, spaces, hyphens and apostrophes' using errcode = '23514';
  end if;

  -- Without the lock, two people saving the same name at the same moment would both pass the check below.
  perform pg_advisory_xact_lock(hashtext(public.canonical_text(new.full_name)));

  if exists (
    select 1
    from public.profiles
    where id <> new.id
      and public.canonical_text(full_name) = public.canonical_text(new.full_name)
  ) then
    raise exception 'This name is already used by someone else' using errcode = '23505';
  end if;

  return new;
end;
$$;
