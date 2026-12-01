import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { NotificationList } from "@/components/notification-list";
import { getCurrentProfile } from "@/lib/auth";
import { getNotificationInbox } from "@/lib/notifications";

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
  const profile = await getCurrentProfile();
  const { notifications } = await getNotificationInbox(profile.id);

  if (notifications.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="font-semibold">Nenhuma notificação ainda</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Quando alguém elogiar, comentar ou reagir ao que é seu, aparece aqui.
        </p>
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
