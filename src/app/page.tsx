import Link from "next/link";
import { Suspense } from "react";
import { MoodCheckin } from "@/components/app-aside";
import { AppShell } from "@/components/app-shell";
import { CurrentUserComposer } from "@/components/feed/current-user-composer";
import { FeedLiveUpdates } from "@/components/feed/feed-live-updates";
import { FeedSearchForm } from "@/components/feed/feed-search-form";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { LoadMorePostsLink } from "@/components/feed/load-more-posts-link";
import { PostCard } from "@/components/feed/post-card";
import { TodaySummary } from "@/components/today-summary";
import { getCurrentProfile } from "@/lib/auth";
import { canLoadMorePosts, FEED_PAGE_SIZE, getFeedPosts, parseFeedSize } from "@/lib/feed";
import { MAXIMUM_FEED_SEARCH_LENGTH } from "@/lib/feed-search";
import { getTodaySummary } from "@/lib/today-summary";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <AppShell activeHref="/">
      <main className="flex-1">
        <FeedLiveUpdates />
        <div className="p-4 pb-0">
          <Suspense fallback={<div className="h-19 animate-pulse rounded-2xl bg-muted" />}>
            <CurrentUserComposer searchParams={searchParams} />
          </Suspense>
        </div>
        <Suspense fallback={null}>
          <TodayItems />
        </Suspense>
        <div className="px-4 pt-4 lg:hidden">
          <Suspense fallback={<div className="h-20 animate-pulse rounded-2xl bg-muted" />}>
            <MoodCheckin />
          </Suspense>
        </div>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function TodayItems() {
  const profile = await getCurrentProfile();
  const items = await getTodaySummary(profile.id);
  return <TodaySummary items={items} className="px-4 pt-4" />;
}

async function Feed({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { posts: requestedSize, q: requestedSearch } = await searchParams;
  const feedSize = parseFeedSize(requestedSize);
  const searchQuery = typeof requestedSearch === "string" ? requestedSearch.trim().slice(0, MAXIMUM_FEED_SEARCH_LENGTH) : "";
  const profile = await getCurrentProfile();
  const posts = await getFeedPosts(profile.id, { limit: feedSize, search: searchQuery || undefined });
  const loadMoreParams = new URLSearchParams({ ...(searchQuery && { q: searchQuery }), posts: String(feedSize + FEED_PAGE_SIZE) });

  return (
    <div className="space-y-4 p-4">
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
