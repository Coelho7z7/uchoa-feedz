#!/usr/bin/env bash
# Puts the demo back to its starting point. Visitors can only act as @demo.uchoa.local people, so deleting them
# takes everything visitors created along (the tables cascade), and the seeds then create everyone again.
# Uploaded photos stay in Storage, which SQL can't delete; the daily upload limit keeps them few.
set -euo pipefail

if [ -z "${DEMO_SUPABASE_DB_URL:-}" ]; then
  echo "::error::Missing the DEMO_SUPABASE_DB_URL repository secret. See the Demonstração section of the README."
  exit 1
fi

psql "$DEMO_SUPABASE_DB_URL" --quiet -v ON_ERROR_STOP=1 \
  -f supabase/seed/remove-demo-data.sql \
  -f supabase/seed/demo-data.sql \
  -f supabase/seed/demo-site-accounts.sql
