import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CelebrationListItem } from "@/components/celebrations/celebration-list-item";
import { DepartmentFeedTabs, type DepartmentFeedView } from "@/components/departments/department-feed-tabs";
import { DepartmentHeader } from "@/components/departments/department-header";
import { DepartmentMembers } from "@/components/departments/department-members";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { PostCard } from "@/components/feed/post-card";
import { PostGroup } from "@/components/feed/post-group";
import { BadgeCollection } from "@/components/people/badge-collection";
import { getCurrentProfile } from "@/lib/auth";
import { getDepartmentBadges } from "@/lib/badges";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { getDepartmentTeam, type DepartmentTeam } from "@/lib/department-team";
import { isDepartment, type Department } from "@/lib/departments";
import { getFeedPosts } from "@/lib/feed";

type DepartmentSearchParams = PageProps<"/departments/[department]">["searchParams"];

export default function DepartmentPage({ params, searchParams }: PageProps<"/departments/[department]">) {
  return (
    <AppShell activeHref="/departments" title="Setor" layout="wide">
      <main className="flex-1 p-4">
        <Suspense fallback={<DepartmentSkeleton />}>
          {params.then(({ department }) => (
            <DepartmentContent department={department} searchParams={searchParams} />
          ))}
        </Suspense>
      </main>
    </AppShell>
  );
}

type DepartmentContentProps = {
  department: string;
  searchParams: DepartmentSearchParams;
};

async function DepartmentContent({ department, searchParams }: DepartmentContentProps) {
  if (!isDepartment(department)) {
    notFound();
  }

  const [viewer, team, celebrations] = await Promise.all([
    getCurrentProfile(),
    getDepartmentTeam(department),
    getUpcomingCelebrations(),
  ]);
  const memberIds = team.members.map((member) => member.id);
  const teamCelebrations = celebrations.filter((celebration) => memberIds.includes(celebration.profileId));

  return (
    <div className="space-y-4 lg:space-y-6">
      <DepartmentHeader department={department} team={team} />
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
        <div className="space-y-4">
          <DepartmentMembers members={team.members} viewerId={viewer.id} />
          {teamCelebrations.length > 0 && (
            <section
              aria-labelledby="department-celebrations-title"
              className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5"
            >
              <h2 id="department-celebrations-title" className="font-semibold">
                Comemorações do time
              </h2>
              <p className="text-sm text-muted-foreground">Nos próximos 30 dias</p>
              <ul className="mt-3 space-y-1">
                {teamCelebrations.map((celebration) => (
                  <CelebrationListItem key={`${celebration.kind}-${celebration.profileId}`} celebration={celebration} />
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="min-w-0 space-y-6">
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-muted" />}>
            <DepartmentBadges department={department} team={team} />
          </Suspense>
          <Suspense fallback={<FeedSkeleton />}>
            <DepartmentFeed
              department={department}
              memberIds={memberIds}
              viewerId={viewer.id}
              viewerIsAdmin={viewer.role === "admin"}
              searchParams={searchParams}
            />
          </Suspense>
        </div>
      </div>
    </div>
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
  searchParams: DepartmentSearchParams;
};

async function DepartmentFeed({ department, memberIds, viewerId, viewerIsAdmin, searchParams }: DepartmentFeedProps) {
  const { view } = await searchParams;
  const activeView: DepartmentFeedView = view === "posts" ? "posts" : "praise";
  const isEmptyTeamFeed = activeView === "posts" && memberIds.length === 0;
  const posts = isEmptyTeamFeed
    ? []
    : await getFeedPosts(
        viewerId,
        activeView === "praise" ? { kind: "praise", praisedTeam: { department, memberIds } } : { authorIds: memberIds },
      );

  return (
    <div className="space-y-4">
      <DepartmentFeedTabs department={department} activeView={activeView} />
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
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
        <PostGroup>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} viewerIsAdmin={viewerIsAdmin} />
          ))}
        </PostGroup>
      )}
    </div>
  );
}

function DepartmentSkeleton() {
  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="h-56 animate-pulse rounded-2xl bg-muted" />
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        <FeedSkeleton />
      </div>
    </div>
  );
}
