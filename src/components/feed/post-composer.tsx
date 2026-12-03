"use client";

import { Award, ImagePlus, ListChecks, Megaphone, X } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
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
import { hasVisibleText } from "@/lib/visible-text";

const COMPOSER_MODES = [
  {
    mode: "post",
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

const TOOLBAR_BUTTON_CLASS_NAME =
  "flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-medium text-primary transition-colors duration-150 outline-none hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary/10 sm:min-h-9 sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-2.5 sm:text-sm sm:pointer-coarse:min-h-11";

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
  greetedColleague: FeedAuthor | null;
  greetingMessage: string;
  initialPraisedColleague: FeedAuthor | null;
  greeting: string;
};

export function PostComposer({
  currentUserId,
  fullName,
  avatarUrl,
  colleagues,
  departments,
  isAdmin,
  greetedColleague,
  greetingMessage,
  initialPraisedColleague,
  greeting,
}: PostComposerProps) {
  const router = useRouter();
  const requestedComposeMode = useSearchParams().get("compose");
  const isComposeRequested = requestedComposeMode !== null;
  // A plain post is what the composer writes when no other kind is picked, so it has no button of its own.
  const toolbarModes = COMPOSER_MODES.flatMap((composerMode) =>
    composerMode.mode === "post" || (composerMode.isAdminOnly && !isAdmin) ? [] : [composerMode],
  );
  const [mode, setMode] = useState<ComposerMode>(
    initialPraisedColleague || requestedComposeMode === "praise" ? "praise" : "post",
  );
  const [isExpanded, setIsExpanded] = useState(
    isComposeRequested || greetedColleague !== null || initialPraisedColleague !== null,
  );
  const [wasComposeRequested, setWasComposeRequested] = useState(isComposeRequested);
  // The "Publicar" links open the composer without discarding what is already written.
  if (isComposeRequested !== wasComposeRequested) {
    setWasComposeRequested(isComposeRequested);
    if (isComposeRequested) {
      setIsExpanded(true);
      setMode(requestedComposeMode === "praise" ? "praise" : "post");
    }
  }
  const activeMode = COMPOSER_MODES.find((composerMode) => composerMode.mode === mode) ?? COMPOSER_MODES[0];
  const [postBody, setPostBody] = useState(greetingMessage);
  const [praiseTargetKind, setPraiseTargetKind] = useState<PraiseTarget["kind"]>("person");
  const [praisedColleague, setPraisedColleague] = useState(initialPraisedColleague);
  const [praisedDepartment, setPraisedDepartment] = useState<Department | null>(null);
  const [praiseValue, setPraiseValue] = useState<PraiseValue | null>(null);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPublishing, startPublishing] = useTransition();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const shouldFocusPromptRef = useRef(false);
  const requestedColleagueId = greetedColleague?.id ?? initialPraisedColleague?.id ?? null;
  const [handledColleagueId, setHandledColleagueId] = useState(requestedColleagueId);
  // Greeting or praising someone from another card fills the composer in without discarding what is already written.
  if (requestedColleagueId !== handledColleagueId) {
    setHandledColleagueId(requestedColleagueId);
    if (initialPraisedColleague) {
      setMode("praise");
      setPraiseTargetKind("person");
      setPraisedColleague(initialPraisedColleague);
      setIsExpanded(true);
    } else if (greetedColleague) {
      setMode("post");
      setPostBody((currentBody) => `${greetingMessage}${currentBody.trim()}`);
      setIsExpanded(true);
    }
  }

  const isPraise = mode === "praise";
  const isDepartmentPraise = praiseTargetKind === "department";
  const praiseTarget: PraiseTarget | null = isDepartmentPraise
    ? praisedDepartment && { kind: "department", department: praisedDepartment }
    : praisedColleague && { kind: "person", personId: praisedColleague.id };
  const hasPraiseDetails = Boolean(praiseTarget && praiseValue);
  const hasContent = hasVisibleText(postBody) || (mode === "post" && selectedImage !== null);
  const isPoll = mode === "poll";
  const hasPollOptions = pollOptions.filter(hasVisibleText).length >= MINIMUM_POLL_OPTIONS;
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
    window.history.replaceState(null, "", `${currentUrl.pathname}${currentUrl.search}`);
  }, [isComposeRequested]);

  // The greeting is already started, so the caret goes after it, ready to keep writing.
  const greetedColleagueId = greetedColleague?.id;
  useEffect(() => {
    if (!greetedColleagueId) {
      return;
    }
    const bodyField = document.getElementById("new-post-body");
    if (bodyField instanceof HTMLTextAreaElement) {
      bodyField.focus();
      bodyField.setSelectionRange(bodyField.value.length, bodyField.value.length);
    }
  }, [greetedColleagueId]);

  function expandComposer(nextMode: ComposerMode = "post") {
    setMode(nextMode);
    setIsExpanded(true);
  }

  function toggleMode(toolbarMode: ComposerMode) {
    expandComposer(mode === toolbarMode ? "post" : toolbarMode);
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
    if (greetedColleague || initialPraisedColleague) {
      router.replace("/", { scroll: false });
    }
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) {
      return;
    }

    setIsExpanded(true);
    const imageProblem = await describePostImageProblem(image);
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

  const toolbar = (
    <div className="-ml-2 flex items-center gap-1">
      {toolbarModes.map(({ mode: toolbarMode, label, icon: ModeIcon }) => (
        <button
          key={toolbarMode}
          type="button"
          onClick={() => toggleMode(toolbarMode)}
          aria-pressed={mode === toolbarMode}
          className={TOOLBAR_BUTTON_CLASS_NAME}
        >
          <ModeIcon className="size-4" />
          {label}
        </button>
      ))}
      <button
        type="button"
        onClick={() => imageInputRef.current?.click()}
        disabled={isPoll}
        className={TOOLBAR_BUTTON_CLASS_NAME}
      >
        <ImagePlus className="size-4" />
        Foto
      </button>
      <input
        ref={imageInputRef}
        type="file"
        accept={ALLOWED_POST_IMAGE_TYPES.join(",")}
        onChange={handleImageChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />
    </div>
  );

  const cancelButton = (
    <Button
      type="button"
      variant="ghost"
      onClick={resetComposer}
      disabled={isPublishing}
      className="h-9 px-3 text-muted-foreground"
    >
      Cancelar
    </Button>
  );
  const submitButton = (
    <Button type="submit" disabled={!canPublish} className="h-9 px-4">
      {isPublishing ? "Publicando..." : activeMode.submitLabel}
    </Button>
  );

  // On phones the floating button opens the composer, so the Mural starts straight with the posts.
  if (!isExpanded) {
    return (
      <div className="flex gap-3 border-b px-4 pt-4 pb-2 max-sm:hidden">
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
          <div className="mt-1 border-t pt-2">{toolbar}</div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border-b p-4 animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] max-sm:fixed max-sm:inset-0 max-sm:z-50 max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:border-0 max-sm:bg-background max-sm:pt-0 max-sm:motion-safe:slide-in-from-bottom-8"
    >
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between bg-background/90 px-2 py-2 backdrop-blur-md sm:hidden">
        {cancelButton}
        {submitButton}
      </div>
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
                            "h-7 rounded-full px-3 text-xs font-medium pointer-coarse:h-10 transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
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
                          "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm ring-1 pointer-coarse:h-11 transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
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
            className="min-h-20 resize-none border-0 bg-transparent px-0 py-2 text-base shadow-none max-sm:min-h-40 focus-visible:ring-0 md:text-base dark:bg-transparent"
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
                className="h-auto max-h-64 w-auto max-w-full rounded-xl ring-1 ring-border"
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
          <div className="space-y-3 border-t pt-3">
            {toolbar}
            <div className="flex items-center justify-end gap-3 max-sm:hidden">
              <p className="mr-auto hidden text-xs text-muted-foreground lg:block">
                {mode === "announcement"
                  ? "O comunicado fica fixado no topo do mural."
                  : "Ctrl + Enter para publicar"}
              </p>
              {cancelButton}
              {submitButton}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
