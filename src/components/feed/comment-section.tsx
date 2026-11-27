"use client";

import { SendHorizontal, Trash2 } from "lucide-react";
import { useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { addComment, deleteComment } from "@/app/feed/actions";
import { DepartmentBadge } from "@/components/department-badge";
import { MentionTextarea } from "@/components/feed/mention-textarea";
import { FormError } from "@/components/form-error";
import { MentionText } from "@/components/mention-text";
import { RelativeTime } from "@/components/relative-time";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedComment } from "@/lib/feed";
import { cn } from "@/lib/utils";

type CommentSectionProps = {
  postId: string;
  comments: FeedComment[];
  canModerate: boolean;
};

export function CommentSection({ postId, comments, canModerate }: CommentSectionProps) {
  const [commentBody, setCommentBody] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSending, startSending] = useTransition();
  const canSend = commentBody.trim().length > 0 && !isSending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) {
      return;
    }

    startSending(async () => {
      const result = await addComment(postId, commentBody);
      if (result) {
        setErrorMessage(result.errorMessage);
        return;
      }
      setCommentBody("");
      setErrorMessage(undefined);
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="space-y-3 border-t pt-4 animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-top-1">
      {comments.length > 0 && (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className={cn(
                "flex gap-2.5",
                comment.isRecent &&
                  "animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-bottom-2",
              )}
            >
              <UserAvatar fullName={comment.author.full_name} avatarUrl={comment.author.avatar_url} size="sm" className="mt-1" />
              <div className="min-w-0 flex-1 rounded-2xl bg-canvas px-3.5 py-2">
                <p className="flex items-baseline gap-2 text-sm">
                  <span className="truncate font-semibold">{comment.author.full_name}</span>
                  <DepartmentBadge department={comment.author.department} isLinked className="size-4 self-center [&_svg]:size-2.5" />
                  <span className="shrink-0 text-xs text-muted-foreground">
                    <RelativeTime isoDate={comment.createdAt} />
                  </span>
                  {(comment.isMine || canModerate) && <DeleteCommentButton commentId={comment.id} />}
                </p>
                <p className="text-sm break-words whitespace-pre-wrap">
                  <MentionText text={comment.body} mentionedPeople={comment.mentionedPeople} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <label htmlFor={`comment-${postId}`} className="sr-only">
          Escreva um comentário
        </label>
        <MentionTextarea
          id={`comment-${postId}`}
          value={commentBody}
          onValueChange={setCommentBody}
          containerClassName="min-w-0 flex-1"
          onKeyDown={handleKeyDown}
          placeholder="Escreva um comentário"
          maxLength={1000}
          rows={1}
          className="min-h-10 resize-none rounded-2xl bg-canvas px-3.5 py-2.5"
        />
        <Button type="submit" size="icon-lg" disabled={!canSend} aria-label="Enviar comentário" className="size-10 rounded-full">
          <SendHorizontal />
        </Button>
      </form>
      <FormError message={errorMessage} />
    </div>
  );
}

function DeleteCommentButton({ commentId }: { commentId: string }) {
  const [isDeleting, startDeleting] = useTransition();

  function handleDelete() {
    startDeleting(async () => {
      const result = await deleteComment(commentId);
      if (result) {
        toast.error(result.errorMessage);
        return;
      }
      toast.success("Comentário excluído");
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        disabled={isDeleting}
        aria-label="Excluir comentário"
        className="ml-auto flex size-6 shrink-0 items-center justify-center self-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:bg-background hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
      >
        <Trash2 className="size-3.5" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir este comentário?</AlertDialogTitle>
          <AlertDialogDescription>Ele sai da publicação para todo mundo. Essa ação não pode ser desfeita.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
