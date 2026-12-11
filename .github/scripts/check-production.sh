#!/usr/bin/env bash
# Checks that production answers: the app on Cloudflare and its Supabase project, which the free plan pauses
# after a week without use. Retries because a fresh deploy takes a few seconds to reach every region.
# APP_URL checks another deployment of the app, such as the demo.
set -u

production_url="${APP_URL:-https://uchoa-feedz.matheushclope.workers.dev}"

if [ -z "${NEXT_PUBLIC_SUPABASE_URL:-}" ] || [ -z "${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-}" ]; then
  echo "::error::Missing the NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY repository variable."
  exit 1
fi

for attempt in 1 2 3 4 5; do
  login_status=$(curl -s -o /dev/null -m 20 -w "%{http_code}" "$production_url/login")
  home_status=$(curl -s -o /dev/null -m 20 -w "%{http_code}" "$production_url/")
  supabase_status=$(curl -s -o /dev/null -m 20 -w "%{http_code}" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/health")
  if [ "$login_status" = "200" ] && [ "$home_status" = "307" ] && [ "$supabase_status" = "200" ]; then
    echo "$production_url is up: /login returned 200, / redirected to sign in and Supabase answered."
    exit 0
  fi
  echo "Attempt $attempt: /login returned $login_status, / returned $home_status and Supabase returned $supabase_status."
  sleep 10
done

exit 1
