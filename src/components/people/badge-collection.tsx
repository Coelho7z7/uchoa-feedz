import {
  Award,
  Castle,
  ChevronDown,
  Flame,
  Gem,
  Gift,
  HandHeart,
  Handshake,
  Medal,
  MessagesSquare,
  Rocket,
  Sparkles,
  Sprout,
  Star,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import type { Badge, BadgeCategory, BadgeId } from "@/lib/badges";
import { PRAISE_VALUES } from "@/lib/praise";
import { cn } from "@/lib/utils";

const MAXIMUM_NEXT_BADGES = 3;

const BADGE_ICONS = {
  month_highlight: Trophy,
  recognized: Star,
  inspiration: Gem,
  first_praise: Sparkles,
  helping_hand: HandHeart,
  active_voice: MessagesSquare,
  newcomer: Sprout,
  veteran: Medal,
  pillar: Castle,
  ...Object.fromEntries(PRAISE_VALUES.map(({ value }) => [`value_${value}`, PRAISE_VALUE_ICONS[value]])),
  team_highlight: Trophy,
  team_recognized: Award,
  team_inspiring: Flame,
  team_generous: Gift,
  team_united: Handshake,
  team_active: Rocket,
} as Record<BadgeId, LucideIcon>;

const MEDAL_CLASS_NAMES: Record<BadgeCategory, string> = {
  highlight: "from-yellow-300 via-amber-400 to-amber-600 text-amber-950",
  recognition: "from-amber-300 to-orange-500 text-white",
  generosity: "from-pink-400 to-rose-600 text-white",
  participation: "from-sky-400 to-sky-700 text-white",
  tenure: "from-emerald-400 to-emerald-700 text-white",
  value: "from-[#4a8ad8] to-[#173f75] text-white",
};

type BadgeCollectionProps = {
  title: string;
  badges: Badge[];
  emptyMessage: string;
};

export function BadgeCollection({ title, badges, emptyMessage }: BadgeCollectionProps) {
  const earnedBadges = badges.filter((badge) => badge.isEarned);
  const lockedBadges = badges
    .filter((badge) => !badge.isEarned)
    .sort((first, second) => second.progress / second.goal - first.progress / first.goal);
  const nextBadges = lockedBadges.slice(0, MAXIMUM_NEXT_BADGES);
  const remainingBadges = lockedBadges.slice(MAXIMUM_NEXT_BADGES);

  return (
    <section aria-labelledby="badges-title" className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="badges-title" className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {earnedBadges.length} de {badges.length}
        </p>
      </div>

      {earnedBadges.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {earnedBadges.map((badge, badgeIndex) => {
            const BadgeIcon = BADGE_ICONS[badge.id];
            return (
              <li
                key={badge.id}
                className="flex flex-col items-center gap-2 rounded-xl p-2 text-center animate-in fade-in-0 fill-mode-both duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:zoom-in-90"
                style={{ animationDelay: `${badgeIndex * 50}ms` }}
              >
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-full bg-linear-to-br shadow-md ring-4 ring-foreground/5",
                    MEDAL_CLASS_NAMES[badge.category],
                  )}
                >
                  <BadgeIcon className="size-6" strokeWidth={2.25} />
                </span>
                <span className="text-sm leading-tight font-semibold">{badge.name}</span>
                <span className="text-xs leading-snug text-muted-foreground">{badge.description}</span>
              </li>
            );
          })}
        </ul>
      )}

      {nextBadges.length > 0 && (
        <div className="mt-5 border-t pt-4">
          <h3 className="text-sm font-medium">Próximas conquistas</h3>
          <ul className="mt-3 space-y-3">
            {nextBadges.map((badge) => (
              <LockedBadgeRow key={badge.id} badge={badge} />
            ))}
          </ul>
          {remainingBadges.length > 0 && (
            <details className="group mt-3">
              <summary className="flex w-fit cursor-pointer list-none items-center gap-1 rounded-md text-sm text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                Ver todas ({remainingBadges.length})
                <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <ul className="mt-3 space-y-3">
                {remainingBadges.map((badge) => (
                  <LockedBadgeRow key={badge.id} badge={badge} />
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </section>
  );
}

function LockedBadgeRow({ badge }: { badge: Badge }) {
  const BadgeIcon = BADGE_ICONS[badge.id];
  const progressPercentage = Math.round((badge.progress / badge.goal) * 100);

  return (
    <li className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
        <BadgeIcon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium">{badge.name}</p>
        <p className="line-clamp-2 text-xs text-muted-foreground">{badge.description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div
          role="progressbar"
          aria-label={`Progresso de ${badge.name}`}
          aria-valuemin={0}
          aria-valuemax={badge.goal}
          aria-valuenow={badge.progress}
          className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary/60" style={{ width: `${progressPercentage}%` }} />
        </div>
        <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
          {badge.progress}/{badge.goal}
        </span>
      </div>
    </li>
  );
}
