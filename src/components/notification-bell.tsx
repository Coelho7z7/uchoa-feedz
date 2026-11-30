"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { markNotificationsAsRead } from "@/app/notifications/actions";
import { RelativeTime } from "@/components/relative-time";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import type { NotificationInbox, NotificationKind } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const MAXIMUM_DISPLAYED_UNREAD_COUNT = 9;

const NOTIFICATION_MESSAGES: Record<NotificationKind, string> = {
  praise: "te elogiou",
  department_praise: "elogiou o seu setor",
  comment: "comentou na sua publicação",
  reaction: "reagiu à sua publicação",
  feedback: "te enviou um feedback privado",
  feedback_reply: "respondeu a um feedback privado",
  mention: "mencionou você",
  announcement_reminder: "pediu para você confirmar a leitura de um comunicado",
};

type NotificationBellProps = {
  viewerId: string;
  inbox: NotificationInbox;
};

export function NotificationBell({ viewerId, inbox }: NotificationBellProps) {
  const router = useRouter();
  const [, startMarkingAsRead] = useTransition();
  // Keeps what was unread when the menu opened highlighted, even after it is marked as read.
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);
  const { notifications, unreadCount } = inbox;

  useEffect(() => {
    const supabase = createClient();
    const notificationChannel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${viewerId}` },
        () => router.refresh(),
      )
      .subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error(`Live notifications are unavailable (${status})`, error);
        }
      });

    return () => {
      void supabase.removeChannel(notificationChannel);
    };
  }, [router, viewerId]);

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      return;
    }

    setHighlightedIds(notifications.filter((notification) => notification.isUnread).map(({ id }) => id));
    if (unreadCount === 0) {
      return;
    }

    startMarkingAsRead(async () => {
      const result = await markNotificationsAsRead();
      if (result) {
        console.error(result.errorMessage);
      }
    });
  }

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        aria-label={unreadCount > 0 ? `Notificações, ${unreadCount} não lidas` : "Notificações"}
        className="relative flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted data-popup-open:text-foreground"
      >
        <Bell className="size-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-[0.65rem] font-semibold text-white tabular-nums ring-2 ring-background">
            {unreadCount > MAXIMUM_DISPLAYED_UNREAD_COUNT ? `${MAXIMUM_DISPLAYED_UNREAD_COUNT}+` : unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(24rem,calc(100vw-1rem))] p-0">
        <p className="border-b px-4 py-3 text-sm font-semibold">Notificações</p>
        {notifications.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Nenhuma notificação ainda. Quando alguém elogiar, comentar ou reagir ao que é seu, aparece aqui.
          </p>
        ) : (
          <div className="max-h-[26rem] overflow-y-auto p-1">
            {notifications.map((notification) => {
              const isHighlighted = notification.isUnread || highlightedIds.includes(notification.id);
              return (
                <DropdownMenuLinkItem
                  key={notification.id}
                  closeOnClick
                  render={<Link href={notification.href} />}
                  className={cn("items-start gap-3 rounded-lg px-3 py-2.5", isHighlighted && "bg-primary/6")}
                >
                  <UserAvatar fullName={notification.actor.full_name} avatarUrl={notification.actor.avatar_url} />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug break-words">
                      <span className="font-semibold">{notification.actor.full_name}</span>{" "}
                      {NOTIFICATION_MESSAGES[notification.kind]}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      <RelativeTime isoDate={notification.createdAt} />
                    </span>
                  </span>
                  {isHighlighted && (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                      <span className="sr-only">Não lida</span>
                    </span>
                  )}
                </DropdownMenuLinkItem>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
