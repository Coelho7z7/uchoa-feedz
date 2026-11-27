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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ReactionBar postId={postId} reactions={reactions} />
        <button
          type="button"
          onClick={() => setIsCommentSectionOpen((isOpen) => !isOpen)}
          aria-expanded={isCommentSectionOpen}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
            isCommentSectionOpen ? "font-medium text-foreground" : "text-muted-foreground",
          )}
        >
          <MessageCircle className="size-4" />
          {describeCommentCount(comments.length)}
        </button>
      </div>
      {isCommentSectionOpen && (
        <CommentSection postId={postId} comments={comments} canModerate={canModerateComments} />
      )}
    </div>
  );
}
