import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database";

export function isAdminClientConfigured() {
  return Boolean(process.env.SUPABASE_SECRET_KEY);
}

// The secret key bypasses row level security, so only call this after checking that the
// current user is an admin.
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    return null;
  }

  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
