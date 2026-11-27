import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { AnnouncementReadersPanel } from "@/components/feed/announcement-readers-panel";
import { PostCard } from "@/components/feed/post-card";
import { getAnnouncementReaders } from "@/lib/announcement-reads";
import { getCurrentProfile } from "@/lib/auth";
import { getFeedPosts } from "@/lib/feed";
import { isUuid } from "@/lib/uuid";

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <AppShell activeHref="/">
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-6 sm:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-md text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          <ChevronLeft className="size-4" />
          Voltar ao mural
        </Link>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-background/70" />}>
          {params.then(({ id }) => (
            <PostContent postId={id} />
          ))}
        </Suspense>
      </main>
    </AppShell>
  );
}

async function PostContent({ postId }: { postId: string }) {
  if (!isUuid(postId)) {
    notFound();
  }

  const viewer = await getCurrentProfile();
  const [post] = await getFeedPosts(viewer.id, { postId });

  if (!post) {
    notFound();
  }

  const viewerIsAdmin = viewer.role === "admin";
  return (
    <>
      <PostCard post={post} viewerIsAdmin={viewerIsAdmin} areCommentsInitiallyOpen />
      {viewerIsAdmin && post.kind === "announcement" && (
        <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-background/70" />}>
          <AnnouncementReaders postId={post.id} authorId={post.author.id} />
        </Suspense>
      )}
    </>
  );
}

async function AnnouncementReaders({ postId, authorId }: { postId: string; authorId: string }) {
  const readers = await getAnnouncementReaders(postId, authorId);
  return <AnnouncementReadersPanel postId={postId} readers={readers} />;
}
