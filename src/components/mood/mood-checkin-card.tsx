"use client";

import { LockKeyhole } from "lucide-react";
import { useId, useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { saveMoodCheckin } from "@/app/mood/actions";
import { getMood, MOODS, type MoodValue } from "@/lib/mood";
import { cn } from "@/lib/utils";

type MoodCheckinCardProps = {
  todayMood: MoodValue | null;
};

export function MoodCheckinCard({ todayMood }: MoodCheckinCardProps) {
  const [optimisticMood, setOptimisticMood] = useOptimistic(todayMood);
  const titleId = useId();
  const [isChanging, setIsChanging] = useState(false);
  const [, startSaving] = useTransition();

  function chooseMood(mood: MoodValue) {
    setIsChanging(false);
    startSaving(async () => {
      setOptimisticMood(mood);
      const result = await saveMoodCheckin(mood);
      if (result) {
        toast.error(result.errorMessage);
      }
    });
  }

  if (optimisticMood && !isChanging) {
    const { emoji, label } = getMood(optimisticMood);
    return (
      <section
        aria-label="Termômetro de humor"
        className="flex items-center gap-3 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border"
      >
        <span aria-hidden className="text-3xl leading-none">
          {emoji}
        </span>
        <p className="min-w-0 flex-1 text-sm">
          <span className="block font-medium">Hoje você está {label.toLowerCase()}</span>
          <span className="block text-muted-foreground">Obrigado por responder.</span>
        </p>
        <button
          type="button"
          onClick={() => setIsChanging(true)}
          className="shrink-0 rounded-md text-sm text-primary underline-offset-4 pointer-coarse:min-h-11 pointer-coarse:px-2 outline-none hover:underline focus-visible:underline"
        >
          Mudar
        </button>
      </section>
    );
  }

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5"
    >
      <h2 id={titleId} className="font-semibold">
        Como você está hoje?
      </h2>
      <div role="group" aria-labelledby={titleId} className="mt-3 grid grid-cols-5 gap-1.5">
        {MOODS.map(({ value, emoji, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => chooseMood(value)}
            aria-label={label}
            aria-pressed={value === optimisticMood}
            title={label}
            className={cn(
              "flex aspect-square items-center justify-center rounded-xl text-2xl transition-[background-color,box-shadow,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 motion-safe:hover:scale-110",
              value === optimisticMood && "bg-primary/10 ring-2 ring-primary/40",
            )}
          >
            {emoji}
          </button>
        ))}
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
        <LockKeyhole className="mt-px size-3.5 shrink-0" />
        Ninguém vê a sua resposta. O RH só vê médias de grupos com 3 pessoas ou mais.
      </p>
    </section>
  );
}
