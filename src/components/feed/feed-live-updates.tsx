"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

const WATCHED_TABLES = ["posts", "post_reactions", "comments", "poll_votes"];
const REFRESH_DELAY_IN_MILLISECONDS = 400;

export function FeedLiveUpdates() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let refreshTimeout: ReturnType<typeof setTimeout> | undefined;

    // A burst of changes (several reactions in a row, for example) becomes a single refresh.
    function scheduleRefresh() {
      clearTimeout(refreshTimeout);
      refreshTimeout = setTimeout(() => router.refresh(), REFRESH_DELAY_IN_MILLISECONDS);
    }

    const feedChannel = supabase.channel("feed-changes");
    for (const table of WATCHED_TABLES) {
      feedChannel.on("postgres_changes", { event: "*", schema: "public", table }, scheduleRefresh);
    }
    feedChannel.subscribe((status, error) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error(`Feed live updates are unavailable (${status})`, error);
      }
    });

    return () => {
      clearTimeout(refreshTimeout);
      void supabase.removeChannel(feedChannel);
    };
  }, [router]);

  return null;
}
