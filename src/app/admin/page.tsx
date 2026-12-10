import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HrAuditLogSection } from "@/components/admin/hr-audit-log-section";
import { HrInsightsSection } from "@/components/admin/hr-insights-section";
import { InvitePersonForm } from "@/components/admin/invite-person-form";
import { TeamDirectory } from "@/components/admin/team-directory";
import { AppShell } from "@/components/app-shell";
import { LinkTabs } from "@/components/link-tabs";
import { MoodSummaryCard } from "@/components/mood/mood-summary-card";
import { MoodTrendChart } from "@/components/mood/mood-trend-chart";
import { getCurrentProfile } from "@/lib/auth";
import { getHrAuditLog } from "@/lib/hr-audit-log";
import { getHrInsights, parseInsightWeekCount } from "@/lib/hr-insights";
import { getMoodSummary, getMoodTrend } from "@/lib/mood-checkins";
import { isAdminClientConfigured } from "@/lib/supabase/admin";
import { getTeamMembers } from "@/lib/team";

type AdminSearchParams = PageProps<"/admin">["searchParams"];

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    notFound();
  }

  return (
    <AppShell activeHref="/admin" title="Painel do RH" layout="wide">
      <main className="flex-1 p-4">
        <Suspense fallback={<TeamSkeleton />}>
          <Team searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function Team({ searchParams }: { searchParams: AdminSearchParams }) {
  const [profile, teamMembers, { section }] = await Promise.all([getCurrentProfile(), getTeamMembers(), searchParams]);
  const isTeamSection = section === "team";
  const isLogSection = section === "log";

  return (
    <div className="space-y-8">
      <LinkTabs
        label="Seções do painel"
        variant="pills"
        tabs={[
          { href: "/admin", label: "Visão geral", isActive: !isTeamSection && !isLogSection },
          { href: "/admin?section=team", label: `Equipe (${teamMembers.length})`, isActive: isTeamSection },
          { href: "/admin?section=log", label: "Registro", isActive: isLogSection },
        ]}
      />
      {isLogSection ? (
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
          <AuditLog />
        </Suspense>
      ) : isTeamSection ? (
        <>
          <InvitePersonForm isConfigured={isAdminClientConfigured()} />
          <section aria-label="Equipe">
            <TeamDirectory teamMembers={teamMembers} currentUserId={profile.id} />
          </section>
        </>
      ) : (
        <>
          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
            <Insights
              searchParams={searchParams}
              teamSize={teamMembers.length}
            />
          </Suspense>
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-muted" />}>
            <MoodSummary />
          </Suspense>
        </>
      )}
    </div>
  );
}

async function Insights({
  searchParams,
  teamSize,
}: {
  searchParams: AdminSearchParams;
  teamSize: number;
}) {
  const { weeks } = await searchParams;
  const weekCount = parseInsightWeekCount(weeks);
  const insights = await getHrInsights(weekCount);
  return <HrInsightsSection insights={insights} weekCount={weekCount} teamSize={teamSize} />;
}

async function AuditLog() {
  return <HrAuditLogSection entries={await getHrAuditLog()} />;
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
        <div key={skeletonIndex} className="h-36 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}
