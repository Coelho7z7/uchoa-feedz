"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { markNotificationsAsRead } from "@/app/notifications/actions";
import { RelativeTime } from "@/components/relative-time";
import { UserAvatar } from "@/components/user-avatar";
import { NOTIFICATION_MESSAGES } from "@/lib/notification-messages";
import type { UserNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";

type NotificationListProps = {
  notifications: UserNotification[];
};

export function NotificationList({ notifications }: NotificationListProps) {
  // Keeps what was unread when the page opened highlighted, even after it is marked as read.
  const [highlightedIds] = useState(() =>
    notifications.filter((notification) => notification.isUnread).map(({ id }) => id),
  );
  const hasUnread = notifications.some((notification) => notification.isUnread);

  useEffect(() => {
    if (!hasUnread) {
      return;
    }
    void markNotificationsAsRead().then((result) => {
      if (result) {
        console.error(result.errorMessage);
      }
    });
  }, [hasUnread]);

  return (
    <ul>
      {notifications.map((notification) => {
        const isHighlighted = highlightedIds.includes(notification.id);
        return (
          <li key={notification.id}>
            <Link
              href={notification.href}
              className={cn(
                "flex items-start gap-3 border-b px-4 py-3 transition-colors duration-150 outline-none hover:bg-foreground/3 focus-visible:bg-foreground/5",
                isHighlighted && "bg-primary/4",
              )}
            >
              <UserAvatar fullName={notification.actor.full_name} avatarUrl={notification.actor.avatar_url} size="lg" />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug break-words">
                  <span className="font-bold">{notification.actor.full_name}</span>{" "}
                  {NOTIFICATION_MESSAGES[notification.kind]}
                </span>
                <span className="block text-sm text-muted-foreground">
                  <RelativeTime isoDate={notification.createdAt} />
                </span>
              </span>
              {isHighlighted && (
                <span className="mt-2 size-2 shrink-0 rounded-full bg-primary">
                  <span className="sr-only">Não lida</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
