import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CelebrationsCard } from "@/components/celebrations-card";
import { DepartmentHighlightCard } from "@/components/departments/department-highlight-card";
import { CurrentUserComposer } from "@/components/feed/current-user-composer";
import { FeedLiveUpdates } from "@/components/feed/feed-live-updates";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { LoadMorePostsLink } from "@/components/feed/load-more-posts-link";
import { PostCard } from "@/components/feed/post-card";
import { MoodCheckinCard } from "@/components/mood/mood-checkin-card";
import { TodaySummary } from "@/components/today-summary";
import { getCurrentProfile } from "@/lib/auth";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { formatCompanyMonth, formatCompanyToday, getCompanyGreeting } from "@/lib/company-calendar";
import { getMonthlyDepartmentRanking } from "@/lib/department-ranking";
import { canLoadMorePosts, FEED_PAGE_SIZE, getFeedPosts, parseFeedSize } from "@/lib/feed";
import { getTodayMood } from "@/lib/mood-checkins";
import { getTodaySummary } from "@/lib/today-summary";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <AppShell activeHref="/">
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <Suspense fallback={<div className="h-15 sm:h-16" />}>
          <Greeting />
        </Suspense>
        <Suspense fallback={null}>
          <TodayItems />
        </Suspense>
        <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
          <main className="min-w-0 space-y-4">
            <FeedLiveUpdates />
            <Suspense fallback={<div className="h-17 animate-pulse rounded-2xl bg-background/70 sm:h-19" />}>
              <CurrentUserComposer />
            </Suspense>
            <Suspense fallback={<FeedSkeleton />}>
              <Feed searchParams={searchParams} />
            </Suspense>
          </main>
          <aside className="order-first space-y-4 lg:sticky lg:top-26 lg:order-none">
            <Suspense fallback={<div className="h-20 animate-pulse rounded-2xl bg-background/70" />}>
              <MoodCheckin />
            </Suspense>
            <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-background/70" />}>
              <DepartmentHighlight />
            </Suspense>
            <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-background/70" />}>
              <UpcomingCelebrations />
            </Suspense>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

async function Greeting() {
  const profile = await getCurrentProfile();
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">
        {getCompanyGreeting()}, {profile.full_name.split(" ")[0]}
      </h1>
      <p className="mt-1 text-muted-foreground first-letter:uppercase">{formatCompanyToday()}</p>
    </div>
  );
}

async function TodayItems() {
  const profile = await getCurrentProfile();
  const items = await getTodaySummary(profile.id);
  return <TodaySummary items={items} className="mt-4" />;
}

async function MoodCheckin() {
  const profile = await getCurrentProfile();
  const todayMood = await getTodayMood(profile.id);
  return <MoodCheckinCard todayMood={todayMood} />;
}

async function DepartmentHighlight() {
  const ranking = await getMonthlyDepartmentRanking();
  return <DepartmentHighlightCard ranking={ranking} monthName={formatCompanyMonth()} />;
}

async function UpcomingCelebrations() {
  const celebrations = await getUpcomingCelebrations();
  return <CelebrationsCard celebrations={celebrations} />;
}

async function Feed({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { posts: requestedSize } = await searchParams;
  const feedSize = parseFeedSize(requestedSize);
  const profile = await getCurrentProfile();
  const posts = await getFeedPosts(profile.id, { limit: feedSize });

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
        <p className="font-semibold">O mural ainda está vazio</p>
        <p className="mt-1 text-sm text-muted-foreground">Faça a primeira publicação e dê o pontapé inicial.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} viewerIsAdmin={profile.role === "admin"} />
      ))}
      {canLoadMorePosts(feedSize, posts.length) && (
        <div className="flex justify-center pt-2">
          <LoadMorePostsLink href={`/?posts=${feedSize + FEED_PAGE_SIZE}`} />
        </div>
      )}
    </div>
  );
}
