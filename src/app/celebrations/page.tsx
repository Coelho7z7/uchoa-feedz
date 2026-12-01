import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CelebrationCalendarGrid, MonthCelebrationList } from "@/components/celebrations/celebration-calendar";
import { getCelebrationCalendar } from "@/lib/celebrations";

export default function CelebrationsPage({ searchParams }: PageProps<"/celebrations">) {
  return (
    <AppShell activeHref="/celebrations" layout="wide">
      <main className="flex-1 p-4">
        <div>
          <Suspense fallback={<CalendarSkeleton />}>
            <CelebrationCalendarContent searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </AppShell>
  );
}

async function CelebrationCalendarContent({ searchParams }: Pick<PageProps<"/celebrations">, "searchParams">) {
  const { month } = await searchParams;
  const calendar = await getCelebrationCalendar(typeof month === "string" ? month : undefined);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
      <CelebrationCalendarGrid calendar={calendar} />
      <MonthCelebrationList calendar={calendar} />
    </div>
  );
}

function CalendarSkeleton() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
      <div className="h-[34rem] animate-pulse rounded-2xl bg-muted" />
      <div className="h-48 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
