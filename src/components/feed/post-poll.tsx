"use client";

import { Check } from "lucide-react";
import { useOptimistic, useTransition, type CSSProperties } from "react";
import { toast } from "sonner";
import { castPollVote } from "@/app/feed/actions";
import type { FeedPoll } from "@/lib/feed";
import { cn } from "@/lib/utils";

function withVote(poll: FeedPoll, votedOptionId: string | null): FeedPoll {
  const countChange = (optionId: string) =>
    (optionId === votedOptionId ? 1 : 0) - (optionId === poll.myOptionId ? 1 : 0);

  return {
    options: poll.options.map((option) => ({ ...option, voteCount: option.voteCount + countChange(option.id) })),
    voteCount: poll.voteCount + (votedOptionId ? 1 : 0) - (poll.myOptionId ? 1 : 0),
    myOptionId: votedOptionId,
  };
}

type PostPollProps = {
  postId: string;
  poll: FeedPoll;
};

export function PostPoll({ postId, poll }: PostPollProps) {
  const [optimisticPoll, applyOptimisticVote] = useOptimistic(poll, withVote);
  const [, startVoting] = useTransition();
  const hasVoted = optimisticPoll.myOptionId !== null;

  function vote(optionId: string | null) {
    if (optionId === optimisticPoll.myOptionId) {
      return;
    }

    startVoting(async () => {
      applyOptimisticVote(optionId);
      const result = await castPollVote(postId, optionId);
      if (result) {
        toast.error(result.errorMessage);
      }
    });
  }

  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {optimisticPoll.options.map((option) => {
          const isMine = option.id === optimisticPoll.myOptionId;
          const share = optimisticPoll.voteCount > 0 ? option.voteCount / optimisticPoll.voteCount : 0;

          return (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => vote(option.id)}
                aria-pressed={isMine}
                className={cn(
                  "relative isolate flex min-h-11 w-full items-center gap-2 overflow-hidden rounded-xl px-4 py-2 text-left text-sm ring-1 transition-[box-shadow,background-color] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isMine ? "font-semibold ring-primary/50" : "ring-border hover:ring-primary/40",
                  !hasVoted && "font-medium hover:bg-primary/5",
                )}
              >
                {hasVoted && (
                  <span
                    aria-hidden
                    // The share goes through a variable so the bars can also grow from zero when the results first show.
                    className={cn(
                      "absolute inset-0 -z-10 origin-left scale-x-(--share) transition-[scale] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-x-0 motion-reduce:transition-none",
                      isMine ? "bg-primary/18" : "bg-muted",
                    )}
                    style={{ "--share": share } as CSSProperties}
                  />
                )}
                <span className="min-w-0 flex-1 break-words">{option.label}</span>
                {isMine && <Check aria-label="Seu voto" className="size-4 shrink-0 text-primary" />}
                {hasVoted && <span className="shrink-0 tabular-nums">{Math.round(share * 100)}%</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>{optimisticPoll.voteCount === 1 ? "1 voto" : `${optimisticPoll.voteCount} votos`}</span>
        {hasVoted ? (
          <button
            type="button"
            onClick={() => vote(null)}
            className="relative pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
          >
            Retirar voto
          </button>
        ) : (
          <span>Vote para ver o resultado</span>
        )}
      </p>
    </div>
  );
}
