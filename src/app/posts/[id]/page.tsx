import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { AnnouncementReadersPanel } from "@/components/feed/announcement-readers-panel";
import { PostCard } from "@/components/feed/post-card";
import { getAnnouncementReaders } from "@/lib/announcement-reads";
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { getFeedPosts } from "@/lib/feed";
import { isUuid } from "@/lib/uuid";

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const { id: postId } = await params;
  if (!isUuid(postId)) {
    notFound();
  }

  const [viewer, [post]] = await Promise.all([getCurrentProfile(), getFeedPosts(await getCurrentUserId(), { postId })]);
  if (!post) {
    notFound();
  }

  const viewerIsAdmin = viewer.role === "admin";
  return (
    <AppShell activeHref="/" title="Publicação" backHref="/">
      <main className="flex-1">
        <PostCard post={post} viewerIsAdmin={viewerIsAdmin} areCommentsInitiallyOpen />
        {viewerIsAdmin && post.kind === "announcement" && (
          <div className="p-4">
            <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-muted" />}>
              <AnnouncementReaders postId={post.id} authorId={post.author.id} />
            </Suspense>
          </div>
        )}
      </main>
    </AppShell>
  );
}

async function AnnouncementReaders({ postId, authorId }: { postId: string; authorId: string }) {
  const readers = await getAnnouncementReaders(postId, authorId);
  return <AnnouncementReadersPanel postId={postId} readers={readers} />;
}
