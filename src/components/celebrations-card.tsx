import { PartyPopper } from "lucide-react";
import Link from "next/link";
import { CelebrationListItem } from "@/components/celebrations/celebration-list-item";
import { TodayConfetti } from "@/components/celebrations/today-confetti";
import type { Celebration } from "@/lib/celebrations";

export const MAXIMUM_VISIBLE_CELEBRATIONS = 8;

type CelebrationsCardProps = {
  celebrations: Celebration[];
  viewerId: string;
};

export function CelebrationsCard({ celebrations, viewerId }: CelebrationsCardProps) {
  const todayCelebration = celebrations.find((celebration) => celebration.isToday);

  return (
    <section
      aria-labelledby="celebrations-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5"
    >
      {todayCelebration && <TodayConfetti date={todayCelebration.date} />}
      <div className="flex items-center justify-between gap-3">
        <h2 id="celebrations-title" className="flex items-center gap-2 font-semibold">
          <PartyPopper className="size-4 text-primary" />
          Comemorações
        </h2>
        <Link
          href="/celebrations"
          className="text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          Ver calendário
        </Link>
      </div>

      {celebrations.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nenhuma comemoração nos próximos 30 dias.</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {celebrations.slice(0, MAXIMUM_VISIBLE_CELEBRATIONS).map((celebration) => (
            <CelebrationListItem
              key={`${celebration.kind}-${celebration.profileId}`}
              celebration={celebration}
              canCongratulate={celebration.profileId !== viewerId}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
