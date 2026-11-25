import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { CelebrationsCard } from "@/components/celebrations-card";
import { FeedLiveUpdates } from "@/components/feed/feed-live-updates";
import { PostCard } from "@/components/feed/post-card";
import { PostComposer } from "@/components/feed/post-composer";
import { getCurrentProfile } from "@/lib/auth";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { getColleagues, getFeedPosts } from "@/lib/feed";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <AppHeader activeHref="/" />
      <div className="mx-auto grid w-full max-w-5xl flex-1 items-start gap-4 px-4 py-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
        <main className="min-w-0 space-y-4">
          <FeedLiveUpdates />
          <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-background/70" />}>
            <CurrentUserComposer />
          </Suspense>
          <Suspense fallback={<FeedSkeleton />}>
            <Feed />
          </Suspense>
        </main>
        <aside className="order-first space-y-4 lg:sticky lg:top-22 lg:order-none">
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-background/70" />}>
            <UpcomingCelebrations />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}

async function UpcomingCelebrations() {
  const celebrations = await getUpcomingCelebrations();
  return <CelebrationsCard celebrations={celebrations} />;
}

async function CurrentUserComposer() {
  const profile = await getCurrentProfile();
  const colleagues = await getColleagues(profile.id);
  return (
    <PostComposer
      currentUserId={profile.id}
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
      colleagues={colleagues}
      isAdmin={profile.role === "admin"}
    />
  );
}

async function Feed() {
  const profile = await getCurrentProfile();
  const posts = await getFeedPosts(profile.id);

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-black/10 px-6 py-14 text-center">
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
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="h-44 animate-pulse rounded-2xl bg-background/70" />
      ))}
    </div>
  );
}
