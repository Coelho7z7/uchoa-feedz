import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InvitePersonForm } from "@/components/admin/invite-person-form";
import { TeamMemberRow } from "@/components/admin/team-member-row";
import { AppHeader } from "@/components/app-header";
import { getCurrentProfile } from "@/lib/auth";
import { isAdminClientConfigured } from "@/lib/supabase/admin";
import { getTeamMembers } from "@/lib/team";

export default function AdminPage() {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <AppHeader activeHref="/admin" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">Painel do RH</h1>
        <p className="mt-1 text-muted-foreground">Convide pessoas e mantenha os dados da equipe em dia.</p>
        <div className="mt-6">
          <Suspense fallback={<TeamSkeleton />}>
            <Team />
          </Suspense>
        </div>
      </main>
    </div>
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

function TeamSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="h-36 animate-pulse rounded-2xl bg-background/70" />
      ))}
    </div>
  );
}
