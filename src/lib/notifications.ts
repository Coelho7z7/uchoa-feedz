import { cache } from "react";
import { AUTHOR_COLUMNS, type FeedAuthor } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";

const MAXIMUM_NOTIFICATIONS = 20;

export type NotificationKind =
  | "praise"
  | "department_praise"
  | "comment"
  | "reaction"
  | "feedback"
  | "feedback_reply"
  | "mention"
  | "announcement_reminder";

export type UserNotification = {
  id: string;
  kind: NotificationKind;
  href: string;
  actor: FeedAuthor;
  isUnread: boolean;
  createdAt: string;
};

export type NotificationInbox = {
  notifications: UserNotification[];
  unreadCount: number;
};

type NotificationRow = {
  id: string;
  kind: NotificationKind;
  post_id: string | null;
  read_at: string | null;
  created_at: string;
  actor: FeedAuthor;
  feedback: { recipient_id: string } | null;
};

// Feedback the viewer received lives under "Recebidos"; replies to feedback they wrote live under "Enviados".
function buildNotificationHref(notificationRow: NotificationRow, viewerId: string) {
  if (notificationRow.post_id) {
    return `/posts/${notificationRow.post_id}`;
  }

  return notificationRow.feedback?.recipient_id === viewerId ? "/feedback" : "/feedback?box=sent";
}

export const getNotificationInbox = cache(async (viewerId: string): Promise<NotificationInbox> => {
  const supabase = await createClient();
  const [notificationsResult, unreadResult] = await Promise.all([
    supabase
      .from("notifications")
      .select(
        `id, kind, post_id, read_at, created_at, actor:profiles!actor_id (${AUTHOR_COLUMNS}), feedback:feedbacks (recipient_id)`,
      )
      .eq("recipient_id", viewerId)
      .order("created_at", { ascending: false })
      .limit(MAXIMUM_NOTIFICATIONS)
      .overrideTypes<NotificationRow[], { merge: false }>(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", viewerId)
      .is("read_at", null),
  ]);

  if (notificationsResult.error) {
    throw new Error(`Failed to load the notifications of ${viewerId}: ${notificationsResult.error.message}`);
  }

  if (unreadResult.error) {
    throw new Error(`Failed to count the unread notifications of ${viewerId}: ${unreadResult.error.message}`);
  }

  return {
    notifications: notificationsResult.data.map((notificationRow) => ({
      id: notificationRow.id,
      kind: notificationRow.kind,
      href: buildNotificationHref(notificationRow, viewerId),
      actor: notificationRow.actor,
      isUnread: notificationRow.read_at === null,
      createdAt: notificationRow.created_at,
    })),
    unreadCount: unreadResult.count ?? 0,
  };
});
