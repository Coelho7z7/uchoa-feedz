import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "@/lib/supabase/database";

export async function createClient() {
  // Supabase data is per person and changes all the time, and the auth client reads the clock,
  // so it must never run during a (runtime) prerender.
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch (error) {
            // Server Components cannot set cookies; the proxy refreshes the session instead.
            console.debug("Skipped setting Supabase cookies outside a Server Action or Route Handler", error);
          }
        },
      },
    },
  );
}
