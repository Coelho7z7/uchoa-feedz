"use client";

import Image from "next/image";
import { useOptimistic, useState, useTransition } from "react";
import { toggleReaction } from "@/app/feed/actions";
import { AnimatedCount } from "@/components/animated-count";
import { playReactionAnimation, preloadReactionAnimations } from "@/components/feed/reaction-animations";
import { REACTIONS, type ReactionKind, type ReactionSummary } from "@/lib/reactions";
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
      setErrorMessage(result?.errorMessage);
    });
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      onPointerEnter={preloadReactionAnimations}
      onFocus={preloadReactionAnimations}
    >
      {REACTIONS.map(({ kind, label }) => {
        const { count, reactedByMe } = optimisticReactions[kind];
        return (
          <button
            key={kind}
            type="button"
            onClick={(event) => handleReactionClick(event.currentTarget, kind)}
            aria-pressed={reactedByMe}
            aria-label={count > 0 ? `${label} (${count})` : label}
            title={label}
            className={cn(
              "relative flex h-8 items-center gap-1.5 rounded-full px-2.5 text-sm tabular-nums ring-1 transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95",
              reactedByMe
                ? "bg-primary/10 font-medium text-primary ring-primary/40"
                : "text-muted-foreground ring-border hover:bg-muted",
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
              className="size-[18px]"
            />
            {count > 0 && <AnimatedCount value={count} />}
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
