"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { scheduleLiveRefresh } from "@/components/live-refresh";
import { connectRealtimeAsViewer, createClient } from "@/lib/supabase/client";

export function NotificationLiveUpdates() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let notificationChannel: ReturnType<typeof supabase.channel> | undefined;
    let isMounted = true;

    void connectRealtimeAsViewer(supabase).then((viewerId) => {
      if (!isMounted || !viewerId) {
        return;
      }

      // Each page joins its own channel: the one the previous page left lingers until the server confirms,
      // and joining it again by the same name would attach to it and be dropped along with it.
      notificationChannel = supabase
        .channel(`notifications:${crypto.randomUUID()}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${viewerId}` },
          () => scheduleLiveRefresh(() => router.refresh()),
        )
        .subscribe((status, error) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            console.error(`Live notifications are unavailable (${status})`, error);
          }
        });
    });

    return () => {
      isMounted = false;
      if (notificationChannel) {
        void supabase.removeChannel(notificationChannel);
      }
    };
  }, [router]);

  return null;
}
