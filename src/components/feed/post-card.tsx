import { Megaphone, Pin } from "lucide-react";
import Link from "next/link";
import { DepartmentBadge } from "@/components/department-badge";
import { AnnouncementReadBar } from "@/components/feed/announcement-read-bar";
import { PostBody } from "@/components/feed/post-body";
import { EditablePostArticle } from "@/components/feed/post-editing";
import { PostFooter } from "@/components/feed/post-footer";
import { PostMenu } from "@/components/feed/post-menu";
import { PostPhoto } from "@/components/feed/post-photo";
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
        "relative flex gap-3 border-b px-4 pt-3 pb-2",
        isAnnouncement && "bg-primary/4",
        post.isRecent &&
          "animate-in fade-in-0 duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-top-3",
      )}
    >
      <Link href={`/people/${post.author.id}`} prefetch={false} tabIndex={-1} aria-hidden className="shrink-0">
        <UserAvatar fullName={post.author.full_name} avatarUrl={post.author.avatar_url} size="lg" />
      </Link>

      <div className="min-w-0 flex-1 space-y-3">
        <header className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            {(isAnnouncement || post.isPinned) && (
              <p className="mb-0.5 flex flex-wrap items-center gap-3 text-[0.8125rem] font-semibold text-muted-foreground">
                {isAnnouncement && (
                  <span className="inline-flex items-center gap-1 text-primary">
                    <Megaphone className="size-3.5" />
                    Comunicado
                  </span>
                )}
                {post.isPinned && (
                  <span className="inline-flex items-center gap-1">
                    <Pin className="size-3.5" />
                    Fixado
                  </span>
                )}
              </p>
            )}
            <p className="flex min-w-0 items-center gap-1.5 text-[0.9375rem]">
              <Link
                href={`/people/${post.author.id}`}
                prefetch={false}
                className="min-w-0 truncate font-bold underline-offset-4 outline-none hover:underline focus-visible:underline"
              >
                {post.author.full_name}
              </Link>
              <DepartmentBadge department={post.author.department} isLinked />
              <span className="shrink-0 text-muted-foreground max-sm:hidden">
                · <RelativeTime isoDate={post.createdAt} />
                {post.editedAt && <span> · editado</span>}
              </span>
            </p>
            <p className="flex min-w-0 text-sm whitespace-pre text-muted-foreground">
              <span className="truncate">{post.author.job_title}</span>
              <span className="shrink-0 sm:hidden">
                {post.author.job_title && " · "}
                <RelativeTime isoDate={post.createdAt} />
                {post.editedAt && " · editado"}
              </span>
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

        {post.imageUrl && <PostPhoto imageUrl={post.imageUrl} authorName={post.author.full_name} />}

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
      </div>
    </EditablePostArticle>
  );
}
