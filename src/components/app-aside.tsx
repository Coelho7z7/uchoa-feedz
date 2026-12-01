import { Suspense } from "react";
import { CelebrationsCard } from "@/components/celebrations-card";
import { DepartmentHighlightCard } from "@/components/departments/department-highlight-card";
import { MoodCheckinCard } from "@/components/mood/mood-checkin-card";
import { getCurrentProfile } from "@/lib/auth";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { formatCompanyMonth } from "@/lib/company-calendar";
import { getMonthlyDepartmentRanking } from "@/lib/department-ranking";
import { getTodayMood } from "@/lib/mood-checkins";

export function AppAside() {
  return (
    <>
      <Suspense fallback={<div className="h-20 animate-pulse rounded-2xl bg-muted" />}>
        <MoodCheckin />
      </Suspense>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-muted" />}>
        <UpcomingCelebrations />
      </Suspense>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
        <DepartmentHighlight />
      </Suspense>
    </>
  );
}

export async function MoodCheckin() {
  const profile = await getCurrentProfile();
  const todayMood = await getTodayMood(profile.id);
  return <MoodCheckinCard todayMood={todayMood} />;
}

async function DepartmentHighlight() {
  const ranking = await getMonthlyDepartmentRanking();
  return <DepartmentHighlightCard ranking={ranking} monthName={formatCompanyMonth()} />;
}

async function UpcomingCelebrations() {
  const [profile, celebrations] = await Promise.all([getCurrentProfile(), getUpcomingCelebrations()]);
  return <CelebrationsCard celebrations={celebrations} viewerId={profile.id} />;
}
