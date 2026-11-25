"use client";

import { Award, Megaphone, PenLine } from "lucide-react";
import { useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { createPost, type NewPostDetails } from "@/app/feed/actions";
import { ColleaguePicker } from "@/components/feed/colleague-picker";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";
import { PRAISE_VALUES, type PraiseValue } from "@/lib/praise";
import { cn } from "@/lib/utils";

const COMPOSER_MODES = [
  {
    mode: "post",
    label: "Publicação",
    icon: PenLine,
    isAdminOnly: false,
    bodyLabel: "Nova publicação",
    placeholder: "Compartilhe uma novidade ou uma conquista",
    submitLabel: "Publicar",
  },
  {
    mode: "praise",
    label: "Elogio",
    icon: Award,
    isAdminOnly: false,
    bodyLabel: "Mensagem do elogio",
    placeholder: "Conte o que essa pessoa fez",
    submitLabel: "Enviar elogio",
  },
  {
    mode: "announcement",
    label: "Comunicado",
    icon: Megaphone,
    isAdminOnly: true,
    bodyLabel: "Texto do comunicado",
    placeholder: "Escreva o comunicado para toda a empresa",
    submitLabel: "Publicar comunicado",
  },
] as const;

type ComposerMode = (typeof COMPOSER_MODES)[number]["mode"];

type PostComposerProps = {
  fullName: string;
  avatarUrl: string | null;
  colleagues: FeedAuthor[];
  isAdmin: boolean;
};

export function PostComposer({ fullName, avatarUrl, colleagues, isAdmin }: PostComposerProps) {
  const availableModes = COMPOSER_MODES.filter((composerMode) => isAdmin || !composerMode.isAdminOnly);
  const [mode, setMode] = useState<ComposerMode>("post");
  const activeMode = COMPOSER_MODES.find((composerMode) => composerMode.mode === mode) ?? COMPOSER_MODES[0];
  const [postBody, setPostBody] = useState("");
  const [praisedColleague, setPraisedColleague] = useState<FeedAuthor | null>(null);
  const [praiseValue, setPraiseValue] = useState<PraiseValue | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPublishing, startPublishing] = useTransition();

  const isPraise = mode === "praise";
  const hasPraiseDetails = Boolean(praisedColleague && praiseValue);
  const canPublish = postBody.trim().length > 0 && (!isPraise || hasPraiseDetails) && !isPublishing;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPublish) {
      return;
    }

    const postDetails: NewPostDetails =
      isPraise && praisedColleague && praiseValue
        ? { kind: "praise", recipientId: praisedColleague.id, value: praiseValue }
        : { kind: mode === "announcement" ? "announcement" : "post" };

    startPublishing(async () => {
      const result = await createPost(postBody, postDetails);
      if (result) {
        setErrorMessage(result.errorMessage);
        return;
      }
      setPostBody("");
      setPraisedColleague(null);
      setPraiseValue(null);
      setErrorMessage(undefined);
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-black/5 sm:p-5">
      <div role="group" aria-label="Tipo de publicação" className="inline-flex rounded-full bg-canvas p-1">
        {availableModes.map(({ mode: composerMode, label, icon: ModeIcon }) => (
          <button
            key={composerMode}
            type="button"
            onClick={() => setMode(composerMode)}
            aria-pressed={mode === composerMode}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              mode === composerMode
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <ModeIcon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size="lg" />
        <div className="min-w-0 flex-1 space-y-4">
          {isPraise && (
            <>
              <div className="space-y-2">
                <Label htmlFor="praise-recipient">Quem você quer elogiar?</Label>
                <ColleaguePicker
                  id="praise-recipient"
                  colleagues={colleagues}
                  selectedColleague={praisedColleague}
                  onSelectedColleagueChange={setPraisedColleague}
                />
              </div>
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-medium">Qual valor essa pessoa mostrou?</legend>
                <div className="flex flex-wrap gap-2">
                  {PRAISE_VALUES.map(({ value, label }) => {
                    const ValueIcon = PRAISE_VALUE_ICONS[value];
                    const isSelected = praiseValue === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setPraiseValue(value)}
                        aria-pressed={isSelected}
                        className={cn(
                          "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm ring-1 transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          isSelected
                            ? "bg-primary font-medium text-primary-foreground ring-primary"
                            : "text-muted-foreground ring-border hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <ValueIcon className="size-4" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </>
          )}

          <label htmlFor="new-post-body" className="sr-only">
            {activeMode.bodyLabel}
          </label>
          <Textarea
            id="new-post-body"
            value={postBody}
            onChange={(event) => setPostBody(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={activeMode.placeholder}
            maxLength={2000}
            className="min-h-20 resize-none border-0 bg-transparent px-0 py-2 text-base shadow-none focus-visible:ring-0 md:text-base"
          />
          <FormError message={errorMessage} />
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <p className="hidden text-xs text-muted-foreground sm:block">
              {mode === "announcement"
                ? "O comunicado fica fixado no topo do mural."
                : "Ctrl + Enter para publicar"}
            </p>
            <Button type="submit" disabled={!canPublish} className="ml-auto h-9 px-4">
              {isPublishing ? "Publicando..." : activeMode.submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
