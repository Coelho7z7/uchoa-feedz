import { Suspense } from "react";
import { CelebrationsCard } from "@/components/celebrations-card";
import { DepartmentHighlightCard } from "@/components/departments/department-highlight-card";
import { MoodCheckinCard } from "@/components/mood/mood-checkin-card";
import { TodaySummary } from "@/components/today-summary";
import { getCurrentUserId } from "@/lib/auth";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { formatCompanyMonth } from "@/lib/company-calendar";
import { getMonthlyDepartmentRanking } from "@/lib/department-ranking";
import { getTodayMood } from "@/lib/mood-checkins";
import { getTodaySummary, type TodayItemKind } from "@/lib/today-summary";

// Birthdays and work anniversaries already have their own card right below.
const CELEBRATION_ITEM_KINDS: TodayItemKind[] = ["birthday", "work_anniversary"];

type AppAsideProps = {
  isOnMural: boolean;
  isOnCelebrations: boolean;
};

export function AppAside({ isOnMural, isOnCelebrations }: AppAsideProps) {
  return (
    <>
      {isOnMural && (
        <Suspense fallback={null}>
          <TodayItems />
        </Suspense>
      )}
      <Suspense fallback={<div className="h-20 animate-pulse rounded-2xl bg-muted" />}>
        <MoodCheckin />
      </Suspense>
      {!isOnCelebrations && (
        <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-muted" />}>
          <UpcomingCelebrations />
        </Suspense>
      )}
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
        <DepartmentHighlight />
      </Suspense>
    </>
  );
}

async function TodayItems() {
  const items = await getTodaySummary(await getCurrentUserId());
  const pendingItems = items.filter((item) => !CELEBRATION_ITEM_KINDS.includes(item.kind));
  if (pendingItems.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="today-items-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5"
    >
      <h2 id="today-items-title" className="font-semibold">
        Para hoje
      </h2>
      <TodaySummary items={pendingItems} className="mt-3 flex-wrap" />
    </section>
  );
}

async function MoodCheckin() {
  const todayMood = await getTodayMood(await getCurrentUserId());
  return <MoodCheckinCard todayMood={todayMood} />;
}

async function DepartmentHighlight() {
  const ranking = await getMonthlyDepartmentRanking();
  return <DepartmentHighlightCard ranking={ranking} monthName={formatCompanyMonth()} />;
}

async function UpcomingCelebrations() {
  const [viewerId, celebrations] = await Promise.all([getCurrentUserId(), getUpcomingCelebrations()]);
  return <CelebrationsCard celebrations={celebrations} viewerId={viewerId} />;
}
