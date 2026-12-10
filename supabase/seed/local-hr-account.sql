-- Only for the local database (supabase start): an HR admin who can sign in, since the demo people can't.
-- E-mail rh@demo.uchoa.local, password uchoa-local, authenticator app key JBSWY3DPEHPK3PXP.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, last_sign_in_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values (
  '00000000-0000-0000-0000-000000000000',
  'de000000-0000-4000-8000-0000000000ff',
  'authenticated',
  'authenticated',
  'rh@demo.uchoa.local',
  extensions.crypt('uchoa-local', extensions.gen_salt('bf')),
  now(),
  now(),
  '', '', '', '',
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "RH Local"}',
  now(),
  now()
);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
values (
  gen_random_uuid(),
  'de000000-0000-4000-8000-0000000000ff',
  'de000000-0000-4000-8000-0000000000ff',
  'email',
  '{"sub": "de000000-0000-4000-8000-0000000000ff", "email": "rh@demo.uchoa.local", "email_verified": true}',
  now(),
  now(),
  now()
);

update public.profiles
set role = 'admin', department = 'human_resources', job_title = 'Analista de RH'
where id = 'de000000-0000-4000-8000-0000000000ff';

-- HR powers need the authenticator app's code, so this account already has one, with a fixed key for the E2E tests.
insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, secret, created_at, updated_at)
values (
  'de000000-0000-4000-8000-0000000000fe',
  'de000000-0000-4000-8000-0000000000ff',
  'Uchôa Feedz',
  'totp',
  'verified',
  'JBSWY3DPEHPK3PXP',
  now(),
  now()
);
