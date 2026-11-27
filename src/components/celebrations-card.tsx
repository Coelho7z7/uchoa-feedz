import { BriefcaseBusiness, Cake, PartyPopper } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { Celebration } from "@/lib/celebrations";
import { cn } from "@/lib/utils";

const MAXIMUM_VISIBLE_CELEBRATIONS = 8;

const celebrationDateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" });

function describeCelebration(celebration: Celebration) {
  if (celebration.kind === "birthday") {
    return celebration.isToday ? "Faz aniversário hoje" : "Aniversário";
  }

  const yearsCompleted = celebration.yearsCompleted ?? 0;
  const yearsLabel = yearsCompleted === 1 ? "1 ano de Uchôa" : `${yearsCompleted} anos de Uchôa`;
  return celebration.isToday ? `Completa ${yearsLabel} hoje` : yearsLabel;
}

type CelebrationsCardProps = {
  celebrations: Celebration[];
};

export function CelebrationsCard({ celebrations }: CelebrationsCardProps) {
  return (
    <section
      aria-labelledby="celebrations-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-black/5 sm:p-5"
    >
      <h2 id="celebrations-title" className="flex items-center gap-2 font-semibold">
        <PartyPopper className="size-4 text-primary" />
        Comemorações
      </h2>

      {celebrations.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nenhuma comemoração nos próximos 30 dias.</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {celebrations.slice(0, MAXIMUM_VISIBLE_CELEBRATIONS).map((celebration) => {
            const CelebrationIcon = celebration.kind === "birthday" ? Cake : BriefcaseBusiness;
            return (
              <li key={`${celebration.kind}-${celebration.profileId}`}>
                <Link
                  href={`/people/${celebration.profileId}`}
                  className={cn(
                    "flex items-center gap-3 rounded-xl p-2 transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    celebration.isToday ? "bg-primary/8 hover:bg-primary/12" : "hover:bg-muted",
                  )}
                >
                  <UserAvatar fullName={celebration.fullName} avatarUrl={celebration.avatarUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{celebration.fullName}</p>
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <CelebrationIcon className="size-3.5 shrink-0" />
                      {describeCelebration(celebration)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 text-xs",
                      celebration.isToday ? "font-semibold text-primary" : "text-muted-foreground",
                    )}
                  >
                    {celebration.isToday
                      ? "Hoje"
                      : celebrationDateFormatter.format(new Date(`${celebration.date}T00:00:00Z`))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
