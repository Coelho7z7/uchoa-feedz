import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { LoadMorePostsLink } from "@/components/feed/load-more-posts-link";
import { PostCard } from "@/components/feed/post-card";
import { LinkTabs } from "@/components/link-tabs";
import { getProfileNavigationItem } from "@/components/navigation-items";
import { BadgeCollection } from "@/components/people/badge-collection";
import { PersonCard } from "@/components/people/person-card";
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { getPersonBadges } from "@/lib/badges";
import { FEED_PAGE_SIZE, getFeedPage, parseFeedSize } from "@/lib/feed";
import { getPersonProfile, getReceivedPraiseCounts, type PersonProfile } from "@/lib/people";
import type { PraiseValue } from "@/lib/praise";
import { isUuid } from "@/lib/uuid";

const PROFILE_TABS = [
  { tab: "posts", label: "Publicações" },
  { tab: "praise", label: "Elogios" },
  { tab: "badges", label: "Insígnias" },
] as const;

type ProfileTab = (typeof PROFILE_TABS)[number]["tab"];

export default async function PersonPage({ params, searchParams }: PageProps<"/people/[id]">) {
  const [{ id: personId }, { tab: requestedTab, posts: requestedSize }] = await Promise.all([params, searchParams]);
  if (!isUuid(personId)) {
    notFound();
  }

  const [viewerId, personProfile, praiseCounts] = await Promise.all([
    getCurrentUserId(),
    getPersonProfile(personId),
    getReceivedPraiseCounts(personId),
  ]);

  if (!personProfile) {
    notFound();
  }

  const isViewer = personProfile.id === viewerId;
  const activeTab = PROFILE_TABS.find(({ tab }) => tab === requestedTab)?.tab ?? "posts";
  const profileHref = `/people/${personProfile.id}`;

  return (
    <AppShell
      activeHref={isViewer ? getProfileNavigationItem(viewerId).href : "/people"}
      title={personProfile.full_name}
      viewedPersonId={personProfile.id}
    >
      <main className="flex-1">
        <PersonCard personProfile={personProfile} praiseCounts={praiseCounts} isViewer={isViewer} />
        <div className="border-b px-4 py-3">
          <LinkTabs
            label="Seções do perfil"
            tabs={PROFILE_TABS.map(({ tab, label }) => ({
              href: tab === "posts" ? profileHref : `${profileHref}?tab=${tab}`,
              label,
              isActive: tab === activeTab,
            }))}
          />
        </div>
        <Suspense key={activeTab} fallback={<FeedSkeleton />}>
          {activeTab === "badges" ? (
            <PersonBadges personProfile={personProfile} praiseCounts={praiseCounts} isViewer={isViewer} />
          ) : (
            <PersonPosts
              personProfile={personProfile}
              tab={activeTab}
              feedSize={parseFeedSize(requestedSize)}
              isViewer={isViewer}
            />
          )}
        </Suspense>
      </main>
    </AppShell>
  );
}

type PersonPostsProps = {
  personProfile: PersonProfile;
  tab: Exclude<ProfileTab, "badges">;
  feedSize: number;
  isViewer: boolean;
};

async function PersonPosts({ personProfile, tab, feedSize, isViewer }: PersonPostsProps) {
  const [viewer, { posts, canLoadMore }] = await Promise.all([
    getCurrentProfile(),
    getFeedPage(
      await getCurrentUserId(),
      feedSize,
      tab === "praise" ? { kind: "praise", praisedUserIds: [personProfile.id] } : { authorIds: [personProfile.id] },
    ),
  ]);
  const loadMoreParams = new URLSearchParams({
    ...(tab === "praise" && { tab }),
    posts: String(feedSize + FEED_PAGE_SIZE),
  });

  return (
    <div>
      {posts.length === 0 ? (
        <PersonPostsEmptyState personProfile={personProfile} tab={tab} isViewer={isViewer} />
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} viewerIsAdmin={viewer.role === "admin"} />)
      )}
      {canLoadMore && (
        <div className="flex justify-center py-4">
          <LoadMorePostsLink href={`/people/${personProfile.id}?${loadMoreParams}`} />
        </div>
      )}
    </div>
  );
}

function PersonPostsEmptyState({ personProfile, tab, isViewer }: Omit<PersonPostsProps, "feedSize">) {
  const firstName = personProfile.full_name.split(" ")[0];
  const emptyState =
    tab === "praise"
      ? {
          message: isViewer ? "Você ainda não recebeu elogios" : `${firstName} ainda não recebeu elogios`,
          action: isViewer ? null : { href: `/?praise=${personProfile.id}`, label: "Que tal ser a primeira pessoa a elogiar?" },
        }
      : {
          message: isViewer ? "Você ainda não publicou nada" : `${firstName} ainda não publicou nada`,
          action: isViewer ? { href: "/?compose=post", label: "Faça a sua primeira publicação" } : null,
        };

  return (
    <div className="px-6 py-14 text-center">
      <p className="font-semibold">{emptyState.message}</p>
      {emptyState.action && (
        <Link
          href={emptyState.action.href}
          className="mt-1 inline-block text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          {emptyState.action.label}
        </Link>
      )}
    </div>
  );
}

type PersonBadgesProps = {
  personProfile: PersonProfile;
  praiseCounts: Record<PraiseValue, number>;
  isViewer: boolean;
};

async function PersonBadges({ personProfile, praiseCounts, isViewer }: PersonBadgesProps) {
  const badges = await getPersonBadges(personProfile.id, personProfile.hireDate, praiseCounts);
  const firstName = personProfile.full_name.split(" ")[0];

  return (
    <div className="p-4">
      <BadgeCollection
        title="Insígnias"
        badges={badges}
        emptyMessage={
          isViewer
            ? "Você ainda não tem insígnias. Elogie colegas e participe do mural para conquistar as primeiras."
            : `${firstName} ainda não conquistou insígnias.`
        }
      />
    </div>
  );
}
