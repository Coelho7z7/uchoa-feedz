import { Trophy } from "lucide-react";
import Link from "next/link";
import { DepartmentBadge } from "@/components/department-badge";
import { UserAvatar } from "@/components/user-avatar";
import type { PraiseRanking } from "@/lib/praise-ranking";
import { cn } from "@/lib/utils";

const monthNameFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" });

type PraiseRankingCardProps = {
  ranking: PraiseRanking;
};

export function PraiseRankingCard({ ranking }: PraiseRankingCardProps) {
  const monthName = monthNameFormatter.format(new Date(`${ranking.monthStartDate}T00:00:00Z`));

  return (
    <section
      aria-labelledby="praise-ranking-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-black/5 sm:p-5"
    >
      <h2 id="praise-ranking-title" className="flex items-center gap-2 font-semibold">
        <Trophy className="size-4 text-primary" />
        Mais elogiados em {monthName}
      </h2>

      {ranking.entries.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Ninguém recebeu elogios em {monthName} ainda.</p>
      ) : (
        <ol className="mt-3 space-y-1">
          {ranking.entries.map(({ recipient, praiseCount }) => {
            // People with the same number of praises share the same position.
            const position =
              1 + ranking.entries.filter((otherEntry) => otherEntry.praiseCount > praiseCount).length;
            const isLeader = position === 1;
            return (
              <li key={recipient.id}>
                <Link
                  href={`/people/${recipient.id}`}
                  className={cn(
                    "flex items-center gap-3 rounded-xl p-2 transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    isLeader ? "bg-primary/8 hover:bg-primary/12" : "hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "w-4 shrink-0 text-center text-sm font-semibold tabular-nums",
                      isLeader ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {position}
                  </span>
                  <UserAvatar fullName={recipient.full_name} avatarUrl={recipient.avatar_url} />
                  <div className="min-w-0 flex-1">
                    <p className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
                      <span className="truncate">{recipient.full_name}</span>
                      <DepartmentBadge department={recipient.department} />
                    </p>
                    {recipient.job_title && (
                      <p className="truncate text-xs text-muted-foreground">{recipient.job_title}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {praiseCount === 1 ? "1 elogio" : `${praiseCount} elogios`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
