import { Megaphone, Pin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DepartmentBadge } from "@/components/department-badge";
import { AnnouncementReadBar } from "@/components/feed/announcement-read-bar";
import { PostBody } from "@/components/feed/post-body";
import { EditablePostArticle } from "@/components/feed/post-editing";
import { PostFooter } from "@/components/feed/post-footer";
import { PostMenu } from "@/components/feed/post-menu";
import { PostPoll } from "@/components/feed/post-poll";
import { PraiseBanner } from "@/components/feed/praise-banner";
import { RelativeTime } from "@/components/relative-time";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedPost } from "@/lib/feed";
import { cn } from "@/lib/utils";

type PostCardProps = {
  post: FeedPost;
  viewerIsAdmin: boolean;
  areCommentsInitiallyOpen?: boolean;
};

export function PostCard({ post, viewerIsAdmin, areCommentsInitiallyOpen = false }: PostCardProps) {
  const isAnnouncement = post.kind === "announcement";
  const canDelete = post.isMine || viewerIsAdmin;
  const canEdit = post.isMine && post.kind !== "poll";

  return (
    <EditablePostArticle
      className={cn(
        "space-y-4 rounded-2xl bg-background p-4 shadow-xs sm:p-5",
        isAnnouncement ? "ring-2 ring-primary/35" : "ring-1 ring-foreground/5",
        post.isRecent &&
          "animate-in fade-in-0 duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-top-3",
      )}
    >
      {(isAnnouncement || post.isPinned) && (
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          {isAnnouncement && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
              <Megaphone className="size-3.5" />
              Comunicado
            </span>
          )}
          {post.isPinned && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Pin className="size-3.5" />
              Fixado no topo
            </span>
          )}
        </div>
      )}

      <header className="flex items-start gap-3">
        <Link href={`/people/${post.author.id}`} tabIndex={-1} aria-hidden className="shrink-0">
          <UserAvatar fullName={post.author.full_name} avatarUrl={post.author.avatar_url} size="lg" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1.5 font-semibold">
            <Link
              href={`/people/${post.author.id}`}
              className="truncate underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {post.author.full_name}
            </Link>
            <DepartmentBadge department={post.author.department} isLinked />
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {post.author.job_title && <span>{post.author.job_title} · </span>}
            <RelativeTime isoDate={post.createdAt} />
            {post.editedAt && <span> · editado</span>}
          </p>
        </div>
        {canDelete && (
          <PostMenu
            postId={post.id}
            isPinned={post.isPinned}
            canPin={viewerIsAdmin}
            canEdit={canEdit}
            canDelete={canDelete}
          />
        )}
      </header>

      {post.praise && <PraiseBanner praise={post.praise} />}

      <PostBody
        postId={post.id}
        body={post.body}
        mentionedPeople={post.mentionedPeople}
        isAnnouncement={isAnnouncement}
      />

      {post.poll && <PostPoll postId={post.id} poll={post.poll} />}

      {post.imageUrl && (
        <a
          href={post.imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block overflow-hidden rounded-xl bg-canvas ring-1 ring-foreground/5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image
            src={post.imageUrl}
            alt={`Foto publicada por ${post.author.full_name}`}
            width={0}
            height={0}
            sizes="(min-width: 1024px) 640px, 100vw"
            unoptimized
            className="mx-auto h-auto max-h-[32rem] w-auto max-w-full"
          />
        </a>
      )}

      {post.readConfirmation && (
        <AnnouncementReadBar
          postId={post.id}
          readConfirmation={post.readConfirmation}
          isAuthor={post.isMine}
          viewerIsAdmin={viewerIsAdmin}
        />
      )}

      <PostFooter
        postId={post.id}
        reactions={post.reactions}
        comments={post.comments}
        canModerateComments={viewerIsAdmin}
        isCommentSectionInitiallyOpen={areCommentsInitiallyOpen}
      />
    </EditablePostArticle>
  );
}
