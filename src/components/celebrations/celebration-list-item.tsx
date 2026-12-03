import { BriefcaseBusiness, Cake, PartyPopper } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { Celebration } from "@/lib/celebrations";
import { cn } from "@/lib/utils";

const celebrationDateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" });

function describeCelebration(celebration: Celebration) {
  if (celebration.kind === "birthday") {
    return celebration.isToday ? "Faz aniversário hoje" : "Aniversário";
  }

  const yearsCompleted = celebration.yearsCompleted ?? 0;
  const yearsLabel = yearsCompleted === 1 ? "1 ano de Uchôa" : `${yearsCompleted} anos de Uchôa`;
  return celebration.isToday ? `Completa ${yearsLabel} hoje` : yearsLabel;
}

type CelebrationListItemProps = {
  celebration: Celebration;
  canCongratulate?: boolean;
  variant?: "card" | "timeline";
};

export function CelebrationListItem({ celebration, canCongratulate = false, variant = "card" }: CelebrationListItemProps) {
  const CelebrationIcon = celebration.kind === "birthday" ? Cake : BriefcaseBusiness;
  const showsCongratulateLink = canCongratulate && celebration.isToday;
  const isTimelineRow = variant === "timeline";

  return (
    <li
      className={cn(
        "flex items-center gap-1",
        isTimelineRow && "gap-3 border-b pr-4 transition-colors duration-150 hover:bg-foreground/3",
        isTimelineRow && celebration.isToday && "bg-primary/4",
      )}
    >
      <Link
        href={`/people/${celebration.profileId}`}
        prefetch={false}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3 outline-none",
          isTimelineRow
            ? "py-3 pl-4 focus-visible:bg-foreground/5"
            : "rounded-xl p-2 transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/50",
          !isTimelineRow && (celebration.isToday ? "bg-primary/8 hover:bg-primary/12" : "hover:bg-muted"),
        )}
      >
        <UserAvatar
          fullName={celebration.fullName}
          avatarUrl={celebration.avatarUrl}
          size={isTimelineRow ? "lg" : "default"}
        />
        <div className="min-w-0 flex-1">
          <p className={cn("truncate", isTimelineRow ? "font-bold" : "text-sm font-medium")}>{celebration.fullName}</p>
          <p
            className={cn(
              "flex items-center gap-1 truncate text-muted-foreground",
              isTimelineRow ? "text-sm" : "text-xs",
            )}
          >
            <CelebrationIcon className="size-3.5 shrink-0" />
            {describeCelebration(celebration)}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0",
            isTimelineRow ? "text-sm" : "text-xs",
            celebration.isToday ? "font-semibold text-primary" : "text-muted-foreground",
          )}
        >
          {celebration.isToday ? "Hoje" : celebrationDateFormatter.format(new Date(`${celebration.date}T00:00:00Z`))}
        </span>
      </Link>
      {showsCongratulateLink && (
        <Link
          href={`/?congratulate=${celebration.profileId}`}
          prefetch={false}
          aria-label={`Parabenizar ${celebration.fullName}`}
          title="Parabenizar"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95"
        >
          <PartyPopper className="size-4" />
        </Link>
      )}
    </li>
  );
}
