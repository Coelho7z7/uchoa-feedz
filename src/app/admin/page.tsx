import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HrInsightsSection } from "@/components/admin/hr-insights-section";
import { InvitePersonForm } from "@/components/admin/invite-person-form";
import { TeamDirectory } from "@/components/admin/team-directory";
import { AppShell } from "@/components/app-shell";
import { MoodSummaryCard } from "@/components/mood/mood-summary-card";
import { MoodTrendChart } from "@/components/mood/mood-trend-chart";
import { getCurrentProfile } from "@/lib/auth";
import { getHrInsights, parseInsightWeekCount } from "@/lib/hr-insights";
import { getMoodSummary, getMoodTrend } from "@/lib/mood-checkins";
import { isAdminClientConfigured } from "@/lib/supabase/admin";
import { getTeamMembers } from "@/lib/team";

type AdminSearchParams = PageProps<"/admin">["searchParams"];

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <AppShell activeHref="/admin">
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">Painel do RH</h1>
        <p className="mt-1 text-muted-foreground">
          Convide pessoas, acompanhe o clima da equipe e mantenha os dados em dia.
        </p>
        <div className="mt-6">
          <Suspense fallback={<TeamSkeleton />}>
            <Team searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </AppShell>
  );
}

async function Team({ searchParams }: { searchParams: AdminSearchParams }) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    notFound();
  }

  const teamMembers = await getTeamMembers();

  return (
    <div className="space-y-8">
      <InvitePersonForm isConfigured={isAdminClientConfigured()} />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-background/70" />}>
        <Insights
          searchParams={searchParams}
          signedInPeopleCount={teamMembers.filter((teamMember) => teamMember.has_signed_in).length}
        />
      </Suspense>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-background/70" />}>
        <MoodSummary />
      </Suspense>
      <section aria-labelledby="team-title" className="space-y-4">
        <h2 id="team-title" className="text-lg font-semibold tracking-tight">
          Equipe <span className="font-normal text-muted-foreground tabular-nums">({teamMembers.length})</span>
        </h2>
        <TeamDirectory teamMembers={teamMembers} currentUserId={profile.id} />
      </section>
    </div>
  );
}

async function Insights({
  searchParams,
  signedInPeopleCount,
}: {
  searchParams: AdminSearchParams;
  signedInPeopleCount: number;
}) {
  const { weeks } = await searchParams;
  const weekCount = parseInsightWeekCount(weeks);
  const insights = await getHrInsights(weekCount);
  return <HrInsightsSection insights={insights} weekCount={weekCount} signedInPeopleCount={signedInPeopleCount} />;
}

async function MoodSummary() {
  const [{ periodInDays, rows }, moodTrend] = await Promise.all([getMoodSummary(), getMoodTrend()]);
  return (
    <div className="space-y-4">
      <MoodSummaryCard periodInDays={periodInDays} rows={rows} />
      <MoodTrendChart weeks={moodTrend} />
    </div>
  );
}

function TeamSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="h-36 animate-pulse rounded-2xl bg-background/70" />
      ))}
    </div>
  );
}
