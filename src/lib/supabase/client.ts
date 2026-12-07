import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/database";

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

// Realtime only sends the rows the viewer is allowed to read, so the socket must carry the session
// before a channel joins; otherwise it joins as anonymous and new rows never arrive.
export async function connectRealtimeAsViewer(supabase: ReturnType<typeof createClient>) {
  const { data: sessionResult, error } = await supabase.auth.getSession();
  if (error) {
    console.error("Failed to read the session for live updates", error);
  }

  const session = sessionResult.session;
  await supabase.realtime.setAuth(session?.access_token ?? null);
  return session?.user.id ?? null;
}
