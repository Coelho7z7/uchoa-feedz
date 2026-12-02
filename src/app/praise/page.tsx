import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { LoadMorePostsLink } from "@/components/feed/load-more-posts-link";
import { PostCard } from "@/components/feed/post-card";
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { canLoadMorePosts, FEED_PAGE_SIZE, getFeedPosts, parseFeedSize } from "@/lib/feed";

export default function PraisePage({ searchParams }: PageProps<"/praise">) {
  return (
    <AppShell activeHref="/praise">
      <main className="flex-1">
        <Suspense fallback={<FeedSkeleton />}>
          <PraiseTimeline searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function PraiseTimeline({ searchParams }: Pick<PageProps<"/praise">, "searchParams">) {
  const { posts: requestedSize } = await searchParams;
  const feedSize = parseFeedSize(requestedSize);
  const [profile, posts] = await Promise.all([
    getCurrentProfile(),
    getFeedPosts(await getCurrentUserId(), { kind: "praise", limit: feedSize }),
  ]);

  if (posts.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="font-semibold">Ninguém foi elogiado ainda</p>
        <Link
          href="/?compose=post"
          className="mt-1 inline-block text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          Faça o primeiro elogio pelo Mural
        </Link>
      </div>
    );
  }

  return (
    <>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} viewerIsAdmin={profile.role === "admin"} />
      ))}
      {canLoadMorePosts(feedSize, posts.length) && (
        <div className="flex justify-center py-4">
          <LoadMorePostsLink href={`/praise?posts=${feedSize + FEED_PAGE_SIZE}`} />
        </div>
      )}
    </>
  );
}
