import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InvitePersonForm } from "@/components/admin/invite-person-form";
import { TeamMemberRow } from "@/components/admin/team-member-row";
import { AppShell } from "@/components/app-shell";
import { MoodSummaryCard } from "@/components/mood/mood-summary-card";
import { getCurrentProfile } from "@/lib/auth";
import { getMoodSummary } from "@/lib/mood-checkins";
import { isAdminClientConfigured } from "@/lib/supabase/admin";
import { getTeamMembers } from "@/lib/team";

export default function AdminPage() {
  return (
    <AppShell activeHref="/admin">
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">Painel do RH</h1>
        <p className="mt-1 text-muted-foreground">
          Convide pessoas, acompanhe o clima da equipe e mantenha os dados em dia.
        </p>
        <div className="mt-6">
          <Suspense fallback={<TeamSkeleton />}>
            <Team />
          </Suspense>
        </div>
      </main>
    </AppShell>
  );
}

async function Team() {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    notFound();
  }

  const teamMembers = await getTeamMembers();

  return (
    <div className="space-y-8">
      <InvitePersonForm isConfigured={isAdminClientConfigured()} />
      <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-background/70" />}>
        <MoodSummary />
      </Suspense>
      <section aria-labelledby="team-title" className="space-y-4">
        <h2 id="team-title" className="text-lg font-semibold tracking-tight">
          Equipe <span className="font-normal text-muted-foreground tabular-nums">({teamMembers.length})</span>
        </h2>
        <ul className="space-y-3">
          {teamMembers.map((teamMember) => (
            <TeamMemberRow key={teamMember.id} teamMember={teamMember} isCurrentUser={teamMember.id === profile.id} />
          ))}
        </ul>
      </section>
    </div>
  );
}

async function MoodSummary() {
  const { periodInDays, rows } = await getMoodSummary();
  return <MoodSummaryCard periodInDays={periodInDays} rows={rows} />;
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
