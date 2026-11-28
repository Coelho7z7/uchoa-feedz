import { Trophy } from "lucide-react";
import Link from "next/link";
import { DEPARTMENT_STYLES } from "@/components/department-badge";
import type { DepartmentRankingEntry } from "@/lib/department-ranking";
import { getDepartmentHref, getDepartmentLabel } from "@/lib/departments";
import { cn } from "@/lib/utils";

const MAXIMUM_RUNNERS_UP = 2;
const praisePerPersonFormatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

function describePraise({ praiseCount, praisePerPerson }: DepartmentRankingEntry) {
  const praiseLabel = praiseCount === 1 ? "1 elogio" : `${praiseCount} elogios`;
  return `${praiseLabel}, ${praisePerPersonFormatter.format(praisePerPerson)} por pessoa`;
}

type DepartmentHighlightCardProps = {
  ranking: DepartmentRankingEntry[];
  monthName: string;
};

export function DepartmentHighlightCard({ ranking, monthName }: DepartmentHighlightCardProps) {
  const [leader, ...runnersUp] = ranking;

  return (
    <section
      aria-labelledby="department-highlight-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5"
    >
      <h2 id="department-highlight-title" className="flex items-center gap-2 font-semibold">
        <Trophy className="size-4 text-primary" />
        Setor destaque de {monthName}
      </h2>

      {leader ? (
        <>
          <LeaderLink leader={leader} />
          {runnersUp.length > 0 && (
            <ol start={2} className="mt-2 space-y-1">
              {runnersUp.slice(0, MAXIMUM_RUNNERS_UP).map((entry, entryIndex) => (
                <RunnerUpItem key={entry.department} entry={entry} position={entryIndex + 2} />
              ))}
            </ol>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Elogios do mês divididos pelo tamanho de cada time.</p>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          Nenhum setor foi elogiado em {monthName} ainda. Elogie um time pelo Mural para abrir a disputa.
        </p>
      )}
    </section>
  );
}

function LeaderLink({ leader }: { leader: DepartmentRankingEntry }) {
  const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[leader.department];

  return (
    <Link
      href={getDepartmentHref(leader.department)}
      className={cn(
        "mt-3 flex items-center gap-3 rounded-xl p-3 ring-1 ring-current/15 transition-shadow duration-150 outline-none hover:ring-current/40 focus-visible:ring-3 focus-visible:ring-ring/50",
        badgeClassName,
      )}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/70 dark:bg-white/10">
        <DepartmentIcon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{getDepartmentLabel(leader.department)}</span>
        <span className="block truncate text-xs opacity-80">{describePraise(leader)}</span>
      </span>
    </Link>
  );
}

function RunnerUpItem({ entry, position }: { entry: DepartmentRankingEntry; position: number }) {
  const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[entry.department];

  return (
    <li>
      <Link
        href={getDepartmentHref(entry.department)}
        className="flex items-center gap-3 rounded-xl p-2 transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="w-4 text-center text-xs font-medium text-muted-foreground tabular-nums">{position}</span>
        <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", badgeClassName)}>
          <DepartmentIcon aria-hidden className="size-4" />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{getDepartmentLabel(entry.department)}</span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {praisePerPersonFormatter.format(entry.praisePerPerson)} por pessoa
        </span>
      </Link>
    </li>
  );
}
