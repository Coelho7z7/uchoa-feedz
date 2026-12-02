"use client";

import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { CommentSection } from "@/components/feed/comment-section";
import { ReactionBar } from "@/components/feed/reaction-bar";
import type { FeedComment } from "@/lib/feed";
import type { ReactionSummary } from "@/lib/reactions";
import { cn } from "@/lib/utils";

type PostFooterProps = {
  postId: string;
  reactions: ReactionSummary;
  comments: FeedComment[];
  canModerateComments: boolean;
  isCommentSectionInitiallyOpen: boolean;
};

function describeCommentCount(commentCount: number) {
  if (commentCount === 0) {
    return "Comentar";
  }
  return commentCount === 1 ? "1 comentário" : `${commentCount} comentários`;
}

export function PostFooter({
  postId,
  reactions,
  comments,
  canModerateComments,
  isCommentSectionInitiallyOpen,
}: PostFooterProps) {
  const [isCommentSectionOpen, setIsCommentSectionOpen] = useState(isCommentSectionInitiallyOpen);

  return (
    <div className="space-y-3">
      <div className="-ml-2 flex flex-wrap items-center gap-1 sm:gap-3">
        <button
          type="button"
          onClick={() => setIsCommentSectionOpen((isOpen) => !isOpen)}
          aria-expanded={isCommentSectionOpen}
          aria-label={describeCommentCount(comments.length)}
          title={describeCommentCount(comments.length)}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-full px-2 pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center text-sm tabular-nums transition-colors duration-150 outline-none hover:bg-primary/10 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50",
            isCommentSectionOpen ? "font-semibold text-primary" : "text-muted-foreground",
          )}
        >
          <MessageCircle className="size-[1.125rem]" />
          {comments.length > 0 && comments.length}
        </button>
        <ReactionBar postId={postId} reactions={reactions} />
      </div>
      {isCommentSectionOpen && (
        <CommentSection postId={postId} comments={comments} canModerate={canModerateComments} />
      )}
    </div>
  );
}
