import { Users } from "lucide-react";
import { DEPARTMENT_STYLES } from "@/components/department-badge";
import { getDepartmentLabel } from "@/lib/departments";
import { getMood, isMoodValue } from "@/lib/mood";
import type { MoodSummaryRow } from "@/lib/mood-checkins";
import { cn } from "@/lib/utils";

const averageMoodFormatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function getAverageMoodEmoji(averageMood: number) {
  const roundedMood = Math.round(averageMood);
  return isMoodValue(roundedMood) ? getMood(roundedMood).emoji : "😐";
}

function describePeople({ peopleCount, checkinCount }: MoodSummaryRow) {
  const peopleLabel = peopleCount === 1 ? "1 pessoa" : `${peopleCount} pessoas`;
  const checkinLabel = checkinCount === 1 ? "1 resposta" : `${checkinCount} respostas`;
  return `${peopleLabel}, ${checkinLabel}`;
}

type MoodSummaryCardProps = {
  periodInDays: number;
  rows: MoodSummaryRow[];
};

export function MoodSummaryCard({ periodInDays, rows }: MoodSummaryCardProps) {
  const companyTotal = rows.find((row) => row.isCompanyTotal);
  const departmentRows = rows
    .filter((row) => !row.isCompanyTotal)
    .sort((first, second) => second.averageMood - first.averageMood);

  return (
    <section aria-labelledby="mood-summary-title" className="space-y-4">
      <div>
        <h2 id="mood-summary-title" className="text-lg font-semibold tracking-tight">
          Termômetro de humor
        </h2>
        <p className="text-sm text-muted-foreground">
          Média dos últimos {periodInDays} dias, de 1 a 5. Grupos com menos de 3 pessoas ficam de fora para ninguém ser
          identificado.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-10 text-center">
          <p className="font-semibold">Ainda não há respostas suficientes</p>
          <p className="mt-1 text-sm text-muted-foreground">
            As médias aparecem quando pelo menos 3 pessoas respondem &quot;Como você está hoje?&quot; no Mural.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-background shadow-xs ring-1 ring-foreground/5">
          {companyTotal && (
            <div className="flex items-center gap-4 p-4 sm:p-5">
              <span aria-hidden className="text-4xl leading-none">
                {getAverageMoodEmoji(companyTotal.averageMood)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Uchôa inteira</p>
                <p className="text-sm text-muted-foreground">{describePeople(companyTotal)}</p>
              </div>
              <p className="text-2xl font-semibold tabular-nums">
                {averageMoodFormatter.format(companyTotal.averageMood)}
              </p>
            </div>
          )}
          {departmentRows.length > 0 && (
            <ul className={cn("divide-y", companyTotal && "border-t")}>
              {departmentRows.map((row) => {
                const departmentStyle = row.department ? DEPARTMENT_STYLES[row.department] : null;
                const DepartmentIcon = departmentStyle?.icon ?? Users;
                return (
                  <li key={row.department ?? "none"} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                        departmentStyle?.badgeClassName ?? "bg-muted text-muted-foreground",
                      )}
                    >
                      <DepartmentIcon aria-hidden className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {row.department ? getDepartmentLabel(row.department) : "Sem setor"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{describePeople(row)}</p>
                    </div>
                    <span aria-hidden className="text-xl leading-none">
                      {getAverageMoodEmoji(row.averageMood)}
                    </span>
                    <span className="w-8 text-right text-sm font-semibold tabular-nums">
                      {averageMoodFormatter.format(row.averageMood)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
