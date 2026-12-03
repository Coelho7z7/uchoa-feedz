"use client";

import { SmilePlus } from "lucide-react";
import Image from "next/image";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleReaction } from "@/app/feed/actions";
import { AnimatedCount } from "@/components/animated-count";
import { playReactionAnimation, preloadReactionAnimations } from "@/components/feed/reaction-animations";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { describeReactors, REACTIONS, type ReactionKind, type ReactionSummary } from "@/lib/reactions";
import { cn } from "@/lib/utils";

const REACTION_BUTTON_CLASS_NAME =
  "group/reaction relative flex h-8 items-center gap-1.5 rounded-full px-2 pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center text-sm tabular-nums transition-[background-color,color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95";

const TOOLTIP_CLASS_NAME =
  "pointer-events-none absolute bottom-full left-1/2 z-20 pointer-coarse:hidden mb-1.5 w-max max-w-56 -translate-x-1/2 origin-bottom scale-95 rounded-md bg-foreground px-2 py-1 text-center text-xs text-background opacity-0 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/reaction:scale-100 group-hover/reaction:opacity-100 group-hover/reaction:delay-150 group-focus-visible/reaction:scale-100 group-focus-visible/reaction:opacity-100 group-data-popup-open/reaction:hidden";

type ReactionBarProps = {
  postId: string;
  reactions: ReactionSummary;
};

function applyReactionToggle(currentReactions: ReactionSummary, kind: ReactionKind): ReactionSummary {
  const reaction = currentReactions[kind];
  return {
    ...currentReactions,
    [kind]: {
      ...reaction,
      count: reaction.count + (reaction.reactedByMe ? -1 : 1),
      reactedByMe: !reaction.reactedByMe,
    },
  };
}

function ReactionEmoji({ kind, size }: { kind: ReactionKind; size: number }) {
  return (
    <Image
      src={`/reactions/${kind}.svg`}
      alt=""
      width={size}
      height={size}
      unoptimized
      draggable={false}
      data-reaction-emoji
      style={{ width: size, height: size }}
    />
  );
}

export function ReactionBar({ postId, reactions }: ReactionBarProps) {
  const [optimisticReactions, toggleOptimisticReaction] = useOptimistic(reactions, applyReactionToggle);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [, startReactionUpdate] = useTransition();
  const reactionBarRef = useRef<HTMLDivElement>(null);
  const pickerTriggerRef = useRef<HTMLButtonElement>(null);
  const usedReactions = REACTIONS.filter(({ kind }) => optimisticReactions[kind].count > 0);

  function handleReactionToggle(kind: ReactionKind) {
    const { count, reactedByMe } = optimisticReactions[kind];

    // Taking back the only vote hides that reaction's button, so focus moves to "Reagir" instead of getting lost.
    if (reactedByMe && count === 1) {
      pickerTriggerRef.current?.focus();
    }

    startReactionUpdate(async () => {
      toggleOptimisticReaction(kind);
      const result = await toggleReaction(postId, kind, !reactedByMe);
      if (result?.isPostDeleted) {
        toast.error(result.errorMessage);
        return;
      }
      setErrorMessage(result?.errorMessage);
    });

    if (reactedByMe) {
      return;
    }

    // The first vote creates the reaction's button in the optimistic render, so the animation waits for it.
    requestAnimationFrame(() => {
      const reactionButton = reactionBarRef.current?.querySelector<HTMLElement>(`[data-reaction-kind="${kind}"]`);
      if (reactionButton) {
        void playReactionAnimation(reactionButton, kind);
      }
    });
  }

  return (
    <div
      ref={reactionBarRef}
      className="flex min-w-0 flex-1 flex-wrap items-center gap-1 sm:gap-3"
      onPointerEnter={preloadReactionAnimations}
      onFocus={preloadReactionAnimations}
    >
      {usedReactions.map(({ kind, label }) => {
        const { count, reactedByMe, otherReactorNames } = optimisticReactions[kind];
        const reactorsDescription = describeReactors(reactedByMe, otherReactorNames);
        return (
          <button
            key={kind}
            type="button"
            onClick={() => handleReactionToggle(kind)}
            aria-pressed={reactedByMe}
            aria-label={reactorsDescription ? `${label} (${count}): ${reactorsDescription}` : label}
            data-reaction-kind={kind}
            className={cn(
              REACTION_BUTTON_CLASS_NAME,
              reactedByMe ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-foreground/6",
            )}
          >
            <ReactionEmoji kind={kind} size={18} />
            <AnimatedCount value={count} />
            <span aria-hidden className={TOOLTIP_CLASS_NAME}>
              <span className="font-medium">{label}</span>
              {reactorsDescription && <span className="block font-normal opacity-80">{reactorsDescription}</span>}
            </span>
          </button>
        );
      })}
      <DropdownMenu orientation="horizontal">
        <DropdownMenuTrigger
          ref={pickerTriggerRef}
          aria-label="Reagir"
          className={cn(
            REACTION_BUTTON_CLASS_NAME,
            "text-muted-foreground hover:bg-foreground/6 data-popup-open:bg-foreground/6",
          )}
        >
          <SmilePlus className="size-[18px]" />
          <span aria-hidden className={TOOLTIP_CLASS_NAME}>
            <span className="font-medium">Reagir</span>
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" className="flex w-auto min-w-0 gap-1 rounded-2xl p-1.5">
          {REACTIONS.map(({ kind, label }) => (
            <DropdownMenuCheckboxItem
              key={kind}
              checked={optimisticReactions[kind].reactedByMe}
              onCheckedChange={() => handleReactionToggle(kind)}
              closeOnClick
              className="w-[4.5rem] flex-col gap-1 rounded-xl px-1 py-2 text-xs pointer-coarse:py-2 data-checked:bg-primary/10 data-checked:font-semibold data-checked:text-primary [&_[data-slot=dropdown-menu-checkbox-item-indicator]]:hidden"
            >
              <ReactionEmoji kind={kind} size={28} />
              {label}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {errorMessage && (
        <p role="alert" className="w-full text-xs text-destructive">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
