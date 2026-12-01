"use client";

import { Award, ImagePlus, ListChecks, Megaphone, PenLine, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { toast } from "sonner";
import { createPoll, createPost, type NewPostDetails, type PraiseTarget } from "@/app/feed/actions";
import { burstConfetti, getConfettiOrigin } from "@/components/confetti";
import { ColleaguePicker } from "@/components/feed/colleague-picker";
import { DepartmentPicker } from "@/components/feed/department-picker";
import { MentionTextarea } from "@/components/feed/mention-textarea";
import { PollOptionsEditor } from "@/components/feed/poll-options-editor";
import { removeUnpublishedPostImage, uploadPostImage } from "@/components/feed/post-image-upload";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/user-avatar";
import { getDepartmentLabel, type Department } from "@/lib/departments";
import type { FeedAuthor } from "@/lib/feed";
import { ALLOWED_POST_IMAGE_TYPES, describePostImageProblem } from "@/lib/post-images";
import { MINIMUM_POLL_OPTIONS } from "@/lib/polls";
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
    mode: "poll",
    label: "Enquete",
    icon: ListChecks,
    isAdminOnly: false,
    bodyLabel: "Pergunta da enquete",
    placeholder: "Faça uma pergunta para o time",
    submitLabel: "Publicar enquete",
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

const PRAISE_TARGET_KINDS = [
  { kind: "person", label: "Pessoa" },
  { kind: "department", label: "Setor" },
] as const satisfies { kind: PraiseTarget["kind"]; label: string }[];

type SelectedImage = {
  file: File;
  previewUrl: string;
};

type PostComposerProps = {
  currentUserId: string;
  fullName: string;
  avatarUrl: string | null;
  colleagues: FeedAuthor[];
  departments: Department[];
  isAdmin: boolean;
  congratulatedColleague: FeedAuthor | null;
  isComposeRequested: boolean;
  greeting: string;
};

export function PostComposer({
  currentUserId,
  fullName,
  avatarUrl,
  colleagues,
  departments,
  isAdmin,
  congratulatedColleague,
  isComposeRequested,
  greeting,
}: PostComposerProps) {
  const router = useRouter();
  const availableModes = COMPOSER_MODES.filter((composerMode) => isAdmin || !composerMode.isAdminOnly);
  const [isExpanded, setIsExpanded] = useState(isComposeRequested || congratulatedColleague !== null);
  const [wasComposeRequested, setWasComposeRequested] = useState(isComposeRequested);
  // The "Publicar" links open the composer without discarding what is already written.
  if (isComposeRequested !== wasComposeRequested) {
    setWasComposeRequested(isComposeRequested);
    if (isComposeRequested) {
      setIsExpanded(true);
    }
  }
  const [mode, setMode] = useState<ComposerMode>("post");
  const activeMode = COMPOSER_MODES.find((composerMode) => composerMode.mode === mode) ?? COMPOSER_MODES[0];
  const [postBody, setPostBody] = useState(
    congratulatedColleague ? `Parabéns, @${congratulatedColleague.full_name}! 🎉 ` : "",
  );
  const [praiseTargetKind, setPraiseTargetKind] = useState<PraiseTarget["kind"]>("person");
  const [praisedColleague, setPraisedColleague] = useState<FeedAuthor | null>(null);
  const [praisedDepartment, setPraisedDepartment] = useState<Department | null>(null);
  const [praiseValue, setPraiseValue] = useState<PraiseValue | null>(null);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPublishing, startPublishing] = useTransition();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const shouldFocusPromptRef = useRef(false);

  const isPraise = mode === "praise";
  const isDepartmentPraise = praiseTargetKind === "department";
  const praiseTarget: PraiseTarget | null = isDepartmentPraise
    ? praisedDepartment && { kind: "department", department: praisedDepartment }
    : praisedColleague && { kind: "person", personId: praisedColleague.id };
  const hasPraiseDetails = Boolean(praiseTarget && praiseValue);
  const hasContent = postBody.trim().length > 0 || (mode === "post" && selectedImage !== null);
  const isPoll = mode === "poll";
  const hasPollOptions = pollOptions.filter((pollOption) => pollOption.trim()).length >= MINIMUM_POLL_OPTIONS;
  const canPublish = hasContent && (!isPraise || hasPraiseDetails) && (!isPoll || hasPollOptions) && !isPublishing;
  const firstName = fullName.split(" ")[0];

  useEffect(() => {
    if (!selectedImage) {
      return;
    }
    return () => URL.revokeObjectURL(selectedImage.previewUrl);
  }, [selectedImage]);

  // Dropping the request from the address lets the next "Publicar" click ask again.
  useEffect(() => {
    if (!isComposeRequested) {
      return;
    }
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete("compose");
    router.replace(`${currentUrl.pathname}${currentUrl.search}`, { scroll: false });
  }, [isComposeRequested, router]);

  // The congratulation message is already started, so the caret goes after it, ready to keep writing.
  useEffect(() => {
    if (!congratulatedColleague) {
      return;
    }
    const bodyField = document.getElementById("new-post-body");
    if (bodyField instanceof HTMLTextAreaElement) {
      bodyField.focus();
      bodyField.setSelectionRange(bodyField.value.length, bodyField.value.length);
    }
  }, [congratulatedColleague]);

  function expandComposer(nextMode: ComposerMode = "post") {
    setMode(nextMode);
    setIsExpanded(true);
  }

  function resetComposer() {
    shouldFocusPromptRef.current = true;
    setPostBody("");
    setPraiseTargetKind("person");
    setPraisedColleague(null);
    setPraisedDepartment(null);
    setPraiseValue(null);
    setPollOptions(["", ""]);
    setSelectedImage(null);
    setErrorMessage(undefined);
    setMode("post");
    setIsExpanded(false);
    if (congratulatedColleague) {
      router.replace("/", { scroll: false });
    }
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) {
      return;
    }

    setIsExpanded(true);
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

    if (isPoll) {
      startPublishing(async () => {
        const result = await createPoll(postBody, pollOptions);
        if (result) {
          setErrorMessage(result.errorMessage);
          return;
        }
        resetComposer();
        toast.success("Enquete publicada");
      });
      return;
    }

    const postDetails: NewPostDetails =
      isPraise && praiseTarget && praiseValue
        ? { kind: "praise", target: praiseTarget, value: praiseValue }
        : { kind: mode === "announcement" ? "announcement" : "post" };
    const publishedMessage = {
      praise: `Elogio enviado para ${
        isDepartmentPraise && praisedDepartment
          ? getDepartmentLabel(praisedDepartment)
          : praisedColleague?.full_name.split(" ")[0]
      }`,
      announcement: "Comunicado publicado e fixado no topo",
      post: "Publicado no mural",
    }[postDetails.kind];
    const confettiOrigin = isPraise ? getConfettiOrigin(event.currentTarget) : null;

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
      resetComposer();
      toast.success(publishedMessage);
      if (confettiOrigin) {
        void burstConfetti(confettiOrigin);
      }
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.form?.requestSubmit();
    }

    if (event.key === "Escape" && !postBody.trim() && !selectedImage) {
      resetComposer();
    }
  }

  const imageInput = (
    <input
      ref={imageInputRef}
      type="file"
      accept={ALLOWED_POST_IMAGE_TYPES.join(",")}
      onChange={handleImageChange}
      className="sr-only"
      tabIndex={-1}
      aria-hidden
    />
  );

  if (!isExpanded) {
    return (
      <div className="flex gap-3 border-b px-4 pt-4 pb-2">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size="lg" />
        <div className="min-w-0 flex-1">
          <button
            ref={(promptButton) => {
              if (promptButton && shouldFocusPromptRef.current) {
                shouldFocusPromptRef.current = false;
                promptButton.focus();
              }
            }}
            type="button"
            onClick={() => expandComposer()}
            className="block h-12 w-full truncate rounded-lg text-left text-xl text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {greeting}, {firstName}! O que há de novo?
          </button>
          <div className="mt-1 flex items-center gap-1 border-t pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => expandComposer("praise")}
              className="-ml-2 h-9 rounded-full px-2.5 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <Award />
              <span className="sr-only sm:not-sr-only">Elogio</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => expandComposer("poll")}
              className="h-9 rounded-full px-2.5 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <ListChecks />
              <span className="sr-only sm:not-sr-only">Enquete</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => imageInputRef.current?.click()}
              className="h-9 rounded-full px-2.5 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <ImagePlus />
              <span className="sr-only sm:not-sr-only">Foto</span>
            </Button>
            <Button type="button" disabled className="ml-auto h-9 rounded-full px-4 font-bold">
              Publicar
            </Button>
          </div>
          {imageInput}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border-b p-4 animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
    >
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
              <span className={cn(mode !== composerMode && "sr-only sm:not-sr-only")}>{label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size="lg" className="hidden sm:flex" />
        <div className="min-w-0 flex-1 space-y-4">
          {isPraise && (
            <div className="space-y-4 animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-top-1">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="praise-recipient">
                    {isDepartmentPraise ? "Qual setor você quer elogiar?" : "Quem você quer elogiar?"}
                  </Label>
                  {departments.length > 0 && (
                    <div role="group" aria-label="Elogiar" className="inline-flex shrink-0 rounded-full bg-canvas p-0.5">
                      {PRAISE_TARGET_KINDS.map(({ kind, label }) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => setPraiseTargetKind(kind)}
                          aria-pressed={praiseTargetKind === kind}
                          className={cn(
                            "h-7 rounded-full px-3 text-xs font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                            praiseTargetKind === kind
                              ? "bg-background text-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {isDepartmentPraise ? (
                  <DepartmentPicker
                    id="praise-recipient"
                    departments={departments}
                    selectedDepartment={praisedDepartment}
                    onSelectedDepartmentChange={setPraisedDepartment}
                  />
                ) : (
                  <ColleaguePicker
                    id="praise-recipient"
                    colleagues={colleagues}
                    selectedColleague={praisedColleague}
                    onSelectedColleagueChange={setPraisedColleague}
                  />
                )}
              </div>
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-medium">
                  {isDepartmentPraise ? "Qual valor o time mostrou?" : "Qual valor essa pessoa mostrou?"}
                </legend>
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
          <MentionTextarea
            id="new-post-body"
            value={postBody}
            onValueChange={setPostBody}
            areMentionsEnabled={!isPoll}
            onKeyDown={handleKeyDown}
            placeholder={isPraise && isDepartmentPraise ? "Conte o que o time fez" : activeMode.placeholder}
            maxLength={2000}
            autoFocus={!isPraise}
            className="min-h-20 resize-none border-0 bg-transparent px-0 py-2 text-base shadow-none focus-visible:ring-0 md:text-base"
          />
          {isPoll && <PollOptionsEditor options={pollOptions} onOptionsChange={setPollOptions} />}
          {selectedImage && !isPoll && (
            <div className="relative w-fit animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:zoom-in-95">
              <Image
                src={selectedImage.previewUrl}
                alt="Foto selecionada para a publicação"
                width={0}
                height={0}
                unoptimized
                className="h-auto max-h-64 w-auto max-w-full rounded-xl ring-1 ring-foreground/5"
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
          <div className="flex flex-wrap items-center gap-2 border-t pt-3 sm:gap-3">
            {imageInput}
            {!isPoll && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => imageInputRef.current?.click()}
                className="h-9 px-3 text-muted-foreground"
              >
                <ImagePlus />
                {selectedImage ? "Trocar foto" : "Foto"}
              </Button>
            )}
            <p className="hidden text-xs text-muted-foreground lg:block">
              {mode === "announcement"
                ? "O comunicado fica fixado no topo do mural."
                : "Ctrl + Enter para publicar"}
            </p>
            <Button
              type="button"
              variant="ghost"
              onClick={resetComposer}
              disabled={isPublishing}
              className="ml-auto h-9 px-3 text-muted-foreground"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!canPublish} className="h-9 px-4">
              {isPublishing ? "Publicando..." : activeMode.submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
