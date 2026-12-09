-- The app reads and writes nothing before sign-in, but Supabase grants every table to the anonymous role. RLS kept
-- rows from visitors, yet Realtime sends deletions without checking RLS, so anyone holding the public key could
-- watch who removed a reaction. Without the grants, a visitor reaches no table at all.
revoke all on all tables in schema public from anon;

alter default privileges for role postgres in schema public revoke all on tables from anon;
