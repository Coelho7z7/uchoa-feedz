import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { PostCard } from "@/components/feed/post-card";
import { PostComposer } from "@/components/feed/post-composer";
import { getCurrentProfile } from "@/lib/auth";
import { getColleagues, getFeedPosts } from "@/lib/feed";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <AppHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-6 sm:py-10">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-background/70" />}>
          <CurrentUserComposer />
        </Suspense>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed />
        </Suspense>
      </main>
    </div>
  );
}

async function CurrentUserComposer() {
  const profile = await getCurrentProfile();
  const colleagues = await getColleagues(profile.id);
  return <PostComposer fullName={profile.full_name} avatarUrl={profile.avatar_url} colleagues={colleagues} />;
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
        <PostCard key={post.id} post={post} />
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
