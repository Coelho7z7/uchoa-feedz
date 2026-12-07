import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CelebrationCalendarGrid, MonthCelebrationList } from "@/components/celebrations/celebration-calendar";
import { getCurrentUserId } from "@/lib/auth";
import { getCelebrationCalendar } from "@/lib/celebrations";

export default function CelebrationsPage({ searchParams }: PageProps<"/celebrations">) {
  return (
    <AppShell activeHref="/celebrations">
      <main className="flex-1">
        <Suspense fallback={<CalendarSkeleton />}>
          <CelebrationCalendarContent searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function CelebrationCalendarContent({ searchParams }: Pick<PageProps<"/celebrations">, "searchParams">) {
  const { month } = await searchParams;
  const [viewerId, calendar] = await Promise.all([
    getCurrentUserId(),
    getCelebrationCalendar(typeof month === "string" ? month : undefined),
  ]);

  return (
    <>
      <CelebrationCalendarGrid calendar={calendar} />
      <MonthCelebrationList calendar={calendar} viewerId={viewerId} />
    </>
  );
}

function CalendarSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b px-4 py-3">
        <div className="h-10 w-48 rounded-lg bg-muted" />
        <div className="mt-2 h-72 rounded-xl bg-muted sm:h-[27rem]" />
      </div>
      {Array.from({ length: 4 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="flex items-center gap-3 border-b px-4 py-3">
          <div className="size-10 rounded-full bg-muted" />
          <div className="h-4 w-48 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
