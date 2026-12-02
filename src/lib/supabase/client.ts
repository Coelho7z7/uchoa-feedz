import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

// Realtime only sends the rows the viewer is allowed to read, so the socket must carry the session
// before a channel joins; otherwise it joins as anonymous and new rows never arrive.
export async function connectRealtimeAsViewer(supabase: ReturnType<typeof createClient>) {
  const { data } = await supabase.auth.getSession();
  await supabase.realtime.setAuth(data.session?.access_token ?? null);
  return data.session?.user.id ?? null;
}
