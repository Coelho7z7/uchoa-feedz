"use client";

import { Reply, SendHorizontal } from "lucide-react";
import { useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { replyToFeedback } from "@/app/feedback/actions";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MAXIMUM_FEEDBACK_REPLY_LENGTH } from "@/lib/feedback";
import { hasVisibleText } from "@/lib/visible-text";

type FeedbackReplyFormProps = {
  feedbackId: string;
};

export function FeedbackReplyForm({ feedbackId }: FeedbackReplyFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSending, startSending] = useTransition();
  const canSend = hasVisibleText(replyBody) && !isSending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) {
      return;
    }

    startSending(async () => {
      const result = await replyToFeedback(feedbackId, replyBody);
      if (result) {
        setErrorMessage(result.errorMessage);
        return;
      }
      setReplyBody("");
      setErrorMessage(undefined);
      setIsOpen(false);
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }

    if (event.key === "Escape" && !replyBody.trim()) {
      setIsOpen(false);
    }
  }

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="-ml-2 text-muted-foreground pointer-coarse:h-11"
      >
        <Reply />
        Responder
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <label htmlFor={`feedback-reply-${feedbackId}`} className="sr-only">
          Escreva uma resposta
        </label>
        <Textarea
          id={`feedback-reply-${feedbackId}`}
          value={replyBody}
          onChange={(event) => setReplyBody(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escreva uma resposta"
          maxLength={MAXIMUM_FEEDBACK_REPLY_LENGTH}
          rows={1}
          autoFocus
          className="min-h-10 resize-none rounded-2xl bg-canvas px-3.5 py-2.5"
        />
        <Button type="submit" size="icon-lg" disabled={!canSend} aria-label="Enviar resposta" className="size-10 rounded-full">
          <SendHorizontal />
        </Button>
      </form>
      <FormError message={errorMessage} />
    </div>
  );
}
