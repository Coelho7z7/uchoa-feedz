"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { isPostBeingEdited } from "@/components/feed/posts-being-edited";
import { connectRealtimeAsViewer, createClient } from "@/lib/supabase/client";

const WATCHED_TABLES = [
  { table: "posts", actorColumn: "author_id" },
  { table: "post_reactions", actorColumn: "user_id" },
  { table: "comments", actorColumn: "author_id" },
  { table: "poll_votes", actorColumn: "user_id" },
];
const REFRESH_DELAY_IN_MILLISECONDS = 400;

export function FeedLiveUpdates() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let refreshTimeout: ReturnType<typeof setTimeout> | undefined;
    let feedChannel: ReturnType<typeof supabase.channel> | undefined;
    let isMounted = true;

    // A burst of changes (several reactions in a row, for example) becomes a single refresh.
    function scheduleRefresh() {
      clearTimeout(refreshTimeout);
      refreshTimeout = setTimeout(() => router.refresh(), REFRESH_DELAY_IN_MILLISECONDS);
    }

    void connectRealtimeAsViewer(supabase).then((viewerId) => {
      if (!isMounted) {
        return;
      }

      feedChannel = supabase.channel(`feed-changes:${crypto.randomUUID()}`);
      for (const { table, actorColumn } of WATCHED_TABLES) {
        feedChannel.on("postgres_changes", { event: "*", schema: "public", table }, (change) => {
          if (table === "posts" && change.eventType === "DELETE" && isPostBeingEdited(String(change.old.id))) {
            toast.error("A publicação que você estava editando foi excluída.");
          }

          // The viewer's own actions already refresh the page when they finish. HR pins other people's
          // posts, though, so an update to the viewer's own post may not come from the viewer.
          const changedRow: Record<string, unknown> = { ...change.old, ...change.new };
          const isPostUpdate = table === "posts" && change.eventType === "UPDATE";
          if (viewerId && changedRow[actorColumn] === viewerId && !isPostUpdate) {
            return;
          }
          scheduleRefresh();
        });
      }
      feedChannel.subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error(`Feed live updates are unavailable (${status})`, error);
        }
      });
    });

    return () => {
      isMounted = false;
      clearTimeout(refreshTimeout);
      if (feedChannel) {
        void supabase.removeChannel(feedChannel);
      }
    };
  }, [router]);

  return null;
}
