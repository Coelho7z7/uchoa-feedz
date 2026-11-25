"use client";

import { useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { createPost } from "@/app/feed/actions";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";

type PostComposerProps = {
  fullName: string;
  avatarUrl: string | null;
};

export function PostComposer({ fullName, avatarUrl }: PostComposerProps) {
  const [postBody, setPostBody] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPublishing, startPublishing] = useTransition();
  const canPublish = postBody.trim().length > 0 && !isPublishing;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPublish) {
      return;
    }

    startPublishing(async () => {
      const result = await createPost(postBody);
      if (result) {
        setErrorMessage(result.errorMessage);
        return;
      }
      setPostBody("");
      setErrorMessage(undefined);
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-black/5 sm:p-5">
      <div className="flex gap-3">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size="lg" />
        <div className="min-w-0 flex-1 space-y-3">
          <label htmlFor="new-post-body" className="sr-only">
            Nova publicação
          </label>
          <Textarea
            id="new-post-body"
            value={postBody}
            onChange={(event) => setPostBody(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Compartilhe uma novidade, um elogio ou uma conquista"
            maxLength={2000}
            className="min-h-20 resize-none border-0 bg-transparent px-0 py-2 text-base shadow-none focus-visible:ring-0 md:text-base"
          />
          <FormError message={errorMessage} />
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <p className="hidden text-xs text-muted-foreground sm:block">Ctrl + Enter para publicar</p>
            <Button type="submit" disabled={!canPublish} className="ml-auto h-9 px-4">
              {isPublishing ? "Publicando..." : "Publicar"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
