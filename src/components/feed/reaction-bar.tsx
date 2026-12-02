"use client";

import Image from "next/image";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleReaction } from "@/app/feed/actions";
import { AnimatedCount } from "@/components/animated-count";
import { playReactionAnimation, preloadReactionAnimations } from "@/components/feed/reaction-animations";
import { describeReactors, REACTIONS, type ReactionKind, type ReactionSummary } from "@/lib/reactions";
import { cn } from "@/lib/utils";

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

export function ReactionBar({ postId, reactions }: ReactionBarProps) {
  const [optimisticReactions, toggleOptimisticReaction] = useOptimistic(reactions, applyReactionToggle);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [, startReactionUpdate] = useTransition();

  function handleReactionClick(reactionButton: HTMLButtonElement, kind: ReactionKind) {
    const shouldReact = !optimisticReactions[kind].reactedByMe;

    if (shouldReact) {
      void playReactionAnimation(reactionButton, kind);
    }

    startReactionUpdate(async () => {
      toggleOptimisticReaction(kind);
      const result = await toggleReaction(postId, kind, shouldReact);
      if (result?.isPostDeleted) {
        toast.error(result.errorMessage);
        return;
      }
      setErrorMessage(result?.errorMessage);
    });
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1 sm:gap-3"
      onPointerEnter={preloadReactionAnimations}
      onFocus={preloadReactionAnimations}
    >
      {REACTIONS.map(({ kind, label }) => {
        const { count, reactedByMe, otherReactorNames } = optimisticReactions[kind];
        const reactorsDescription = describeReactors(reactedByMe, otherReactorNames);
        return (
          <button
            key={kind}
            type="button"
            onClick={(event) => handleReactionClick(event.currentTarget, kind)}
            aria-pressed={reactedByMe}
            aria-label={reactorsDescription ? `${label} (${count}): ${reactorsDescription}` : label}
            className={cn(
              "relative flex h-8 items-center gap-1.5 rounded-full px-2 pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center text-sm tabular-nums transition-[background-color,color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95",
              reactedByMe ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-foreground/6",
              "group/reaction",
            )}
          >
            <Image
              src={`/reactions/${kind}.svg`}
              alt=""
              width={18}
              height={18}
              unoptimized
              draggable={false}
              data-reaction-emoji
              className={cn(
                "size-[18px] transition-[filter,opacity] duration-150",
                count === 0 &&
                  "opacity-50 grayscale group-hover/reaction:opacity-100 group-hover/reaction:grayscale-0 group-focus-visible/reaction:opacity-100 group-focus-visible/reaction:grayscale-0",
              )}
            />
            {count > 0 && <AnimatedCount value={count} />}
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-full left-1/2 z-20 pointer-coarse:hidden mb-1.5 w-max max-w-56 -translate-x-1/2 origin-bottom scale-95 rounded-md bg-foreground px-2 py-1 text-center text-xs text-background opacity-0 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/reaction:scale-100 group-hover/reaction:opacity-100 group-hover/reaction:delay-150 group-focus-visible/reaction:scale-100 group-focus-visible/reaction:opacity-100"
            >
              <span className="font-medium">{label}</span>
              {reactorsDescription && <span className="block font-normal opacity-80">{reactorsDescription}</span>}
            </span>
          </button>
        );
      })}
      {errorMessage && (
        <p role="alert" className="w-full text-xs text-destructive">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
