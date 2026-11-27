"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";

export async function markNotificationsAsRead(): Promise<FormState> {
  const supabase = await createClient();
  // RLS only exposes the viewer's own notifications, so this never touches anyone else's.
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);

  if (error) {
    console.error("Failed to mark notifications as read", error);
    return { errorMessage: "Não foi possível marcar as notificações como lidas." };
  }

  refresh();
  return null;
}
