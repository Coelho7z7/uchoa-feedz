"use client";

import { LockKeyhole } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { sendFeedback } from "@/app/feedback/actions";
import { ColleaguePicker } from "@/components/feed/colleague-picker";
import { FEEDBACK_KIND_STYLES } from "@/components/feedback/feedback-kind-styles";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FeedAuthor } from "@/lib/feed";
import { FEEDBACK_KINDS, MAXIMUM_FEEDBACK_LENGTH, type FeedbackKind } from "@/lib/feedback";
import { cn } from "@/lib/utils";

type FeedbackFormProps = {
  colleagues: FeedAuthor[];
  initialRecipient: FeedAuthor | null;
};

export function FeedbackForm({ colleagues, initialRecipient }: FeedbackFormProps) {
  const [recipient, setRecipient] = useState<FeedAuthor | null>(initialRecipient);
  const [kind, setKind] = useState<FeedbackKind>("recognition");
  const [body, setBody] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSending, startSending] = useTransition();
  const canSend = recipient !== null && body.trim().length > 0 && !isSending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!recipient || !canSend) {
      return;
    }

    startSending(async () => {
      const result = await sendFeedback(recipient.id, kind, body);
      if (result) {
        setErrorMessage(result.errorMessage);
        return;
      }
      toast.success(`Feedback enviado para ${recipient.full_name.split(" ")[0]}`);
      setRecipient(null);
      setKind("recognition");
      setBody("");
      setErrorMessage(undefined);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5">
      <div>
        <h2 className="font-semibold">Enviar feedback</h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <LockKeyhole className="size-3.5 shrink-0" />
          Só a pessoa vai ler.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="feedback-recipient">Para quem?</Label>
        <ColleaguePicker
          id="feedback-recipient"
          colleagues={colleagues}
          selectedColleague={recipient}
          onSelectedColleagueChange={setRecipient}
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Tipo</legend>
        <div className="grid grid-cols-2 gap-2">
          {FEEDBACK_KINDS.map(({ value, label }) => {
            const KindIcon = FEEDBACK_KIND_STYLES[value].icon;
            const isSelected = kind === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setKind(value)}
                aria-pressed={isSelected}
                className={cn(
                  "flex h-10 items-center justify-center gap-2 rounded-xl text-sm ring-1 transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isSelected
                    ? "bg-primary font-medium text-primary-foreground ring-primary"
                    : "text-muted-foreground ring-border hover:bg-muted hover:text-foreground",
                )}
              >
                <KindIcon className="size-4" />
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="feedback-body">Mensagem</Label>
        <Textarea
          id="feedback-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={MAXIMUM_FEEDBACK_LENGTH}
          placeholder={
            kind === "recognition" ? "O que essa pessoa fez bem?" : "O que essa pessoa pode fazer de um jeito diferente?"
          }
          className="min-h-28 resize-none"
        />
      </div>

      <FormError message={errorMessage} />
      <Button type="submit" disabled={!canSend} className="h-10 w-full">
        {isSending ? "Enviando..." : "Enviar feedback"}
      </Button>
    </form>
  );
}
