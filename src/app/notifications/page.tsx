import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { NotificationList } from "@/components/notification-list";
import { getCurrentUserId } from "@/lib/auth";
import { getNotifications } from "@/lib/notifications";

export default function NotificationsPage() {
  return (
    <AppShell activeHref="/notifications">
      <main className="flex-1">
        <Suspense fallback={<NotificationsSkeleton />}>
          <Notifications />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function Notifications() {
  const notifications = await getNotifications(await getCurrentUserId());

  if (notifications.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="font-semibold">Nenhuma notificação ainda</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Quando alguém elogiar, comentar ou reagir ao que é seu, aparece aqui.
        </p>
        <Link
          href="/"
          className="mt-3 inline-block text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          Ver o que a equipe anda publicando
        </Link>
      </div>
    );
  }

  return <NotificationList notifications={notifications} />;
}

function NotificationsSkeleton() {
  return (
    <div className="animate-pulse">
      {Array.from({ length: 6 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="flex items-center gap-3 border-b px-4 py-3">
          <div className="size-10 rounded-full bg-muted" />
          <div className="h-4 w-56 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
