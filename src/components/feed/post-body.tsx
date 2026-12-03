"use client";

import { useEffect, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { editPost } from "@/app/feed/actions";
import { MentionTextarea } from "@/components/feed/mention-textarea";
import { usePostEditing } from "@/components/feed/post-editing";
import { markPostAsBeingEdited } from "@/components/feed/posts-being-edited";
import { FormError } from "@/components/form-error";
import { MentionText } from "@/components/mention-text";
import { Button } from "@/components/ui/button";
import type { MentionablePerson } from "@/lib/mentions";
import { cn } from "@/lib/utils";

type PostBodyProps = {
  postId: string;
  body: string;
  mentionedPeople: MentionablePerson[];
  isAnnouncement: boolean;
};

export function PostBody({ postId, body, mentionedPeople, isAnnouncement }: PostBodyProps) {
  const { isEditing } = usePostEditing();

  if (isEditing) {
    return <PostBodyEditor postId={postId} initialBody={body} />;
  }

  if (!body) {
    return null;
  }

  return (
    <p
      className={cn(
        "leading-relaxed break-words whitespace-pre-wrap",
        isAnnouncement ? "text-base font-medium" : "text-[0.95rem]",
      )}
    >
      <MentionText text={body} mentionedPeople={mentionedPeople} />
    </p>
  );
}

function PostBodyEditor({ postId, initialBody }: { postId: string; initialBody: string }) {
  const { setIsEditing } = usePostEditing();
  const [editedBody, setEditedBody] = useState(initialBody);
  useEffect(() => markPostAsBeingEdited(postId), [postId]);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSaving, startSaving] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    startSaving(async () => {
      const result = await editPost(postId, editedBody);
      if (result?.isPostDeleted) {
        toast.error(result.errorMessage);
        return;
      }
      if (result) {
        setErrorMessage(result.errorMessage);
        return;
      }
      setIsEditing(false);
      toast.success("Publicação editada");
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.form?.requestSubmit();
    }

    if (event.key === "Escape") {
      setIsEditing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor={`edit-post-${postId}`} className="sr-only">
        Editar publicação
      </label>
      <MentionTextarea
        id={`edit-post-${postId}`}
        value={editedBody}
        onValueChange={setEditedBody}
        onKeyDown={handleKeyDown}
        maxLength={2000}
        autoFocus
        className="min-h-24 resize-none rounded-xl bg-canvas px-3.5 py-2.5 text-[0.95rem]"
      />
      <FormError message={errorMessage} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
