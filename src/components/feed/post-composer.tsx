"use client";

import { Award, ImagePlus, Megaphone, PenLine, X } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPost, type NewPostDetails } from "@/app/feed/actions";
import { ColleaguePicker } from "@/components/feed/colleague-picker";
import { removeUnpublishedPostImage, uploadPostImage } from "@/components/feed/post-image-upload";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";
import { ALLOWED_POST_IMAGE_TYPES, describePostImageProblem } from "@/lib/post-images";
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

export type ComposerMode = (typeof COMPOSER_MODES)[number]["mode"];

type SelectedImage = {
  file: File;
  previewUrl: string;
};

type PostComposerProps = {
  currentUserId: string;
  fullName: string;
  avatarUrl: string | null;
  colleagues: FeedAuthor[];
  isAdmin: boolean;
  modes?: readonly ComposerMode[];
};

export function PostComposer({ currentUserId, fullName, avatarUrl, colleagues, isAdmin, modes }: PostComposerProps) {
  const availableModes = COMPOSER_MODES.filter(
    (composerMode) => (isAdmin || !composerMode.isAdminOnly) && (!modes || modes.includes(composerMode.mode)),
  );
  const [mode, setMode] = useState<ComposerMode>(availableModes[0].mode);
  const activeMode = COMPOSER_MODES.find((composerMode) => composerMode.mode === mode) ?? COMPOSER_MODES[0];
  const [postBody, setPostBody] = useState("");
  const [praisedColleague, setPraisedColleague] = useState<FeedAuthor | null>(null);
  const [praiseValue, setPraiseValue] = useState<PraiseValue | null>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPublishing, startPublishing] = useTransition();
  const imageInputRef = useRef<HTMLInputElement>(null);

  const isPraise = mode === "praise";
  const hasPraiseDetails = Boolean(praisedColleague && praiseValue);
  const hasContent = postBody.trim().length > 0 || (mode === "post" && selectedImage !== null);
  const canPublish = hasContent && (!isPraise || hasPraiseDetails) && !isPublishing;

  useEffect(() => {
    if (!selectedImage) {
      return;
    }
    return () => URL.revokeObjectURL(selectedImage.previewUrl);
  }, [selectedImage]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) {
      return;
    }

    const imageProblem = describePostImageProblem(image);
    if (imageProblem) {
      setErrorMessage(imageProblem);
      return;
    }

    setErrorMessage(undefined);
    setSelectedImage({ file: image, previewUrl: URL.createObjectURL(image) });
  }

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
      let uploadedImagePath: string | null = null;
      if (selectedImage) {
        try {
          uploadedImagePath = await uploadPostImage(currentUserId, selectedImage.file);
        } catch (error) {
          console.error(error);
          setErrorMessage("Não foi possível enviar a foto. Tente novamente.");
          return;
        }
      }

      const result = await createPost(postBody, postDetails, uploadedImagePath);
      if (result) {
        if (uploadedImagePath) {
          await removeUnpublishedPostImage(uploadedImagePath);
        }
        setErrorMessage(result.errorMessage);
        return;
      }
      setPostBody("");
      setPraisedColleague(null);
      setPraiseValue(null);
      setSelectedImage(null);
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
      {availableModes.length > 1 && (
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
      )}

      <div className="flex gap-3">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size="lg" />
        <div className="min-w-0 flex-1 space-y-4">
          {isPraise && (
            <div className="space-y-4 animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-top-1">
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
            </div>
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
          {selectedImage && (
            <div className="relative w-fit animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:zoom-in-95">
              <Image
                src={selectedImage.previewUrl}
                alt="Foto selecionada para a publicação"
                width={0}
                height={0}
                unoptimized
                className="h-auto max-h-64 w-auto max-w-full rounded-xl ring-1 ring-black/5"
              />
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Remover foto"
                className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-black/60 text-white transition-colors outline-none hover:bg-black/80 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <X className="size-4" />
              </button>
            </div>
          )}
          <FormError message={errorMessage} />
          <div className="flex items-center gap-3 border-t pt-3">
            <input
              ref={imageInputRef}
              type="file"
              accept={ALLOWED_POST_IMAGE_TYPES.join(",")}
              onChange={handleImageChange}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
            />
            <Button
              type="button"
              variant="ghost"
              onClick={() => imageInputRef.current?.click()}
              className="h-9 px-3 text-muted-foreground"
            >
              <ImagePlus />
              {selectedImage ? "Trocar foto" : "Foto"}
            </Button>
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
