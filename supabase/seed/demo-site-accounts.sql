-- Lets anyone sign in to the public demo as two people from demo-data.sql: Ana Paula (a member) and Camila (HR).
-- Run it after demo-data.sql. The password and the authenticator key are public, like in src/lib/demo-site.ts,
-- because the demo's sign-in buttons use them; these accounts never exist in production.
update auth.users
set
  encrypted_password = extensions.crypt('uchoa-demo', extensions.gen_salt('bf')),
  last_sign_in_at = now()
where id in ('de000000-0000-4000-8000-000000000001', 'de000000-0000-4000-8000-000000000011');

update public.profiles
set role = 'admin'
where id = 'de000000-0000-4000-8000-000000000011';

insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, secret, created_at, updated_at)
values (
  'de000000-0000-4000-8000-0000000000fd',
  'de000000-0000-4000-8000-000000000011',
  'Uchôa Feedz',
  'totp',
  'verified',
  'DEMOUCHOAFEEDZRH',
  now(),
  now()
);
