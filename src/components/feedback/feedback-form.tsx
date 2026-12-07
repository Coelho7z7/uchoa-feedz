"use client";

import { LockKeyhole, SquarePen } from "lucide-react";
import { useRef, useState, useTransition, type FormEvent } from "react";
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
import { hasVisibleText } from "@/lib/visible-text";

type FeedbackFormProps = {
  colleagues: FeedAuthor[];
  initialRecipient: FeedAuthor | null;
};

export function FeedbackForm({ colleagues, initialRecipient }: FeedbackFormProps) {
  // A link to someone's feedback (from their profile) arrives with the form already open for that person.
  const [isOpen, setIsOpen] = useState(initialRecipient !== null);
  const shouldMoveFocusRef = useRef(false);
  const [recipient, setRecipient] = useState<FeedAuthor | null>(initialRecipient);
  const [kind, setKind] = useState<FeedbackKind>("recognition");
  const [body, setBody] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSending, startSending] = useTransition();
  const canSend = recipient !== null && hasVisibleText(body) && !isSending;

  function openForm() {
    shouldMoveFocusRef.current = true;
    setIsOpen(true);
  }

  function closeForm() {
    shouldMoveFocusRef.current = true;
    setIsOpen(false);
    setRecipient(null);
    setKind("recognition");
    setBody("");
    setErrorMessage(undefined);

    // The profile link that opened the form for someone shouldn't open it again on a reload.
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has("to")) {
      currentUrl.searchParams.delete("to");
      window.history.replaceState(null, "", currentUrl);
    }
  }

  function moveFocusTo(element: HTMLElement | null) {
    if (!element || !shouldMoveFocusRef.current) {
      return;
    }
    shouldMoveFocusRef.current = false;
    element.focus();
  }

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
      closeForm();
    });
  }

  if (!isOpen) {
    return (
      <div className="flex items-center gap-3 border-b px-4 py-2.5">
        <PrivacyNotice />
        <Button
          ref={moveFocusTo}
          onClick={openForm}
          aria-label="Novo feedback"
          size="lg"
          className="rounded-full px-4 font-bold"
        >
          <SquarePen />
          Novo<span className="max-sm:hidden"> feedback</span>
        </Button>
      </div>
    );
  }

  return (
    <form
      aria-label="Novo feedback"
      ref={(form) => moveFocusTo(form?.querySelector<HTMLElement>("#feedback-recipient") ?? null)}
      onSubmit={handleSubmit}
      className="space-y-4 border-b p-4 fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:animate-in"
    >
      <PrivacyNotice />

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
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={closeForm} className="h-10 rounded-full px-4">
          Cancelar
        </Button>
        <Button type="submit" disabled={!canSend} className="h-10 rounded-full px-5 font-bold">
          {isSending ? "Enviando..." : "Enviar feedback"}
        </Button>
      </div>
    </form>
  );
}

function PrivacyNotice() {
  return (
    <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm text-muted-foreground">
      <LockKeyhole className="size-3.5 shrink-0" />
      <span className="truncate">Só quem recebe lê. Nem o RH.</span>
    </p>
  );
}
