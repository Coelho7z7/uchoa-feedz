import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CelebrationListItem } from "@/components/celebrations/celebration-list-item";
import { DepartmentHeader } from "@/components/departments/department-header";
import { DepartmentMembers } from "@/components/departments/department-members";
import { DepartmentTabs, parseDepartmentView, type DepartmentView } from "@/components/departments/department-tabs";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { PostCard } from "@/components/feed/post-card";
import { BadgeCollection } from "@/components/people/badge-collection";
import { getCurrentProfile } from "@/lib/auth";
import { getDepartmentBadges } from "@/lib/badges";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { getDepartmentTeam, type DepartmentTeam } from "@/lib/department-team";
import { getDepartmentLabel, isDepartment, type Department } from "@/lib/departments";
import { getFeedPosts } from "@/lib/feed";

type DepartmentSearchParams = PageProps<"/departments/[department]">["searchParams"];

export default async function DepartmentPage({ params, searchParams }: PageProps<"/departments/[department]">) {
  const { department } = await params;
  if (!isDepartment(department)) {
    notFound();
  }

  return (
    <AppShell activeHref="/departments" title={getDepartmentLabel(department)} backHref="/departments">
      <main className="flex-1">
        <Suspense fallback={<DepartmentSkeleton />}>
          <DepartmentContent department={department} searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

type DepartmentContentProps = {
  department: Department;
  searchParams: DepartmentSearchParams;
};

async function DepartmentContent({ department, searchParams }: DepartmentContentProps) {
  const [viewer, team, { view }] = await Promise.all([
    getCurrentProfile(),
    getDepartmentTeam(department),
    searchParams,
  ]);
  const activeView = parseDepartmentView(view);
  const memberIds = team.members.map((member) => member.id);

  return (
    <>
      <DepartmentHeader department={department} team={team} />
      <DepartmentTabs department={department} activeView={activeView} />
      <Suspense key={activeView} fallback={<FeedSkeleton />}>
        {activeView === "people" ? (
          <DepartmentPeople team={team} viewerId={viewer.id} />
        ) : activeView === "badges" ? (
          <div className="p-4">
            <DepartmentBadges department={department} team={team} />
          </div>
        ) : (
          <DepartmentFeed
            department={department}
            memberIds={memberIds}
            viewerId={viewer.id}
            viewerIsAdmin={viewer.role === "admin"}
            activeView={activeView}
          />
        )}
      </Suspense>
    </>
  );
}

async function DepartmentPeople({ team, viewerId }: { team: DepartmentTeam; viewerId: string }) {
  const celebrations = await getUpcomingCelebrations();
  const memberIds = team.members.map((member) => member.id);
  const teamCelebrations = celebrations.filter((celebration) => memberIds.includes(celebration.profileId));

  return (
    <>
      <DepartmentMembers members={team.members} viewerId={viewerId} />
      {teamCelebrations.length > 0 && (
        <section aria-labelledby="department-celebrations-title">
          <div className="border-b px-4 py-3">
            <h2 id="department-celebrations-title" className="text-lg font-bold tracking-tight">
              Comemorações do time
            </h2>
            <p className="text-sm text-muted-foreground">Nos próximos 30 dias</p>
          </div>
          <ul>
            {teamCelebrations.map((celebration) => (
              <CelebrationListItem
                key={`${celebration.kind}-${celebration.profileId}`}
                celebration={celebration}
                canCongratulate={celebration.profileId !== viewerId}
                variant="timeline"
              />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

async function DepartmentBadges({ department, team }: { department: Department; team: DepartmentTeam }) {
  const badges = await getDepartmentBadges(department, team);
  return (
    <BadgeCollection
      title="Conquistas do time"
      badges={badges}
      emptyMessage="O time ainda não tem conquistas. Os elogios e as publicações de cada pessoa do setor contam para todos."
    />
  );
}

type DepartmentFeedProps = {
  department: Department;
  memberIds: string[];
  viewerId: string;
  viewerIsAdmin: boolean;
  activeView: Extract<DepartmentView, "praise" | "posts">;
};

async function DepartmentFeed({ department, memberIds, viewerId, viewerIsAdmin, activeView }: DepartmentFeedProps) {
  const isEmptyTeamFeed = activeView === "posts" && memberIds.length === 0;
  const posts = isEmptyTeamFeed
    ? []
    : await getFeedPosts(
        viewerId,
        activeView === "praise" ? { kind: "praise", praisedTeam: { department, memberIds } } : { authorIds: memberIds },
      );

  return (
    <div>
      {posts.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="font-semibold">
            {activeView === "praise" ? "O time ainda não recebeu elogios" : "O time ainda não publicou no mural"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeView === "praise"
              ? "Elogie o setor inteiro ou alguém do time pelo Mural."
              : "As publicações de quem faz parte do setor aparecem aqui."}
          </p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} viewerIsAdmin={viewerIsAdmin} />)
      )}
    </div>
  );
}

function DepartmentSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-28 bg-muted sm:h-32" />
      <div className="space-y-3 border-b p-4">
        <div className="-mt-14 size-20 rounded-2xl bg-muted ring-4 ring-background" />
        <div className="h-7 w-48 rounded-lg bg-muted" />
      </div>
      {Array.from({ length: 3 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="flex items-center gap-3 border-b px-4 py-3">
          <div className="size-10 rounded-full bg-muted" />
          <div className="h-4 w-40 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
