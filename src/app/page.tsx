import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CelebrationsCard } from "@/components/celebrations-card";
import { DepartmentHighlightCard } from "@/components/departments/department-highlight-card";
import { CurrentUserComposer } from "@/components/feed/current-user-composer";
import { FeedLiveUpdates } from "@/components/feed/feed-live-updates";
import { FeedSearchForm } from "@/components/feed/feed-search-form";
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
import { MAXIMUM_FEED_SEARCH_LENGTH } from "@/lib/feed-search";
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
              <CurrentUserComposer searchParams={searchParams} />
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
  const [profile, celebrations] = await Promise.all([getCurrentProfile(), getUpcomingCelebrations()]);
  return <CelebrationsCard celebrations={celebrations} viewerId={profile.id} />;
}

async function Feed({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { posts: requestedSize, q: requestedSearch } = await searchParams;
  const feedSize = parseFeedSize(requestedSize);
  const searchQuery = typeof requestedSearch === "string" ? requestedSearch.trim().slice(0, MAXIMUM_FEED_SEARCH_LENGTH) : "";
  const profile = await getCurrentProfile();
  const posts = await getFeedPosts(profile.id, { limit: feedSize, search: searchQuery || undefined });
  const loadMoreParams = new URLSearchParams({ ...(searchQuery && { q: searchQuery }), posts: String(feedSize + FEED_PAGE_SIZE) });

  return (
    <div className="space-y-4">
      <FeedSearchForm key={searchQuery} searchQuery={searchQuery} />
      {searchQuery && (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <p className="min-w-0 truncate text-muted-foreground">
            Publicações com <span className="font-medium text-foreground">“{searchQuery}”</span>
          </p>
          <Link
            href="/"
            scroll={false}
            className="shrink-0 text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
          >
            Limpar busca
          </Link>
        </div>
      )}
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
          <p className="font-semibold">{searchQuery ? "Nenhuma publicação encontrada" : "O mural ainda está vazio"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery
              ? "Confira a grafia ou busque por outra palavra."
              : "Faça a primeira publicação e dê o pontapé inicial."}
          </p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} viewerIsAdmin={profile.role === "admin"} />)
      )}
      {canLoadMorePosts(feedSize, posts.length) && (
        <div className="flex justify-center pt-2">
          <LoadMorePostsLink href={`/?${loadMoreParams}`} />
        </div>
      )}
    </div>
  );
}
