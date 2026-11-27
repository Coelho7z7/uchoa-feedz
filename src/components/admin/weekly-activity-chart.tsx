import type { WeeklyEngagement } from "@/lib/hr-insights";
import { cn } from "@/lib/utils";

const ACTIVITY_COLUMNS = [
  { key: "postCount", label: "Publicações" },
  { key: "praiseCount", label: "Elogios" },
  { key: "commentCount", label: "Comentários" },
  { key: "reactionCount", label: "Reações" },
  { key: "voteCount", label: "Votos em enquetes" },
] as const satisfies { key: keyof WeeklyEngagement; label: string }[];

function formatWeekStart(weekStart: string) {
  const [, month, day] = weekStart.split("-");
  return `${day}/${month}`;
}

function describePeople(peopleCount: number) {
  return peopleCount === 1 ? "1 pessoa ativa" : `${peopleCount} pessoas ativas`;
}

// Ticks land on round steps (1, 2 or 5 times a power of ten) and the top tick reaches the busiest week.
function getAxisTicks(maximumValue: number) {
  const roughStep = Math.max(maximumValue, 1) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const roundStep = [1, 2, 5, 10].map((multiplier) => multiplier * magnitude).find((step) => step >= roughStep);
  const step = Math.max(1, roundStep ?? roughStep);
  const tickCount = Math.ceil(Math.max(maximumValue, 1) / step);
  return Array.from({ length: tickCount + 1 }, (_, tickIndex) => tickIndex * step);
}

type WeeklyActivityChartProps = {
  weeks: WeeklyEngagement[];
};

export function WeeklyActivityChart({ weeks }: WeeklyActivityChartProps) {
  const axisTicks = getAxisTicks(Math.max(...weeks.map((week) => week.activePeopleCount)));
  const axisMaximum = axisTicks[axisTicks.length - 1];
  const lastWeekIndex = weeks.length - 1;
  const weeksBetweenLabels = weeks.length <= 6 ? 1 : weeks.length <= 13 ? 2 : 4;

  return (
    <figure className="space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5">
      <figcaption>
        <p className="font-semibold">Pessoas ativas por semana</p>
        <p className="text-sm text-muted-foreground">
          Quem publicou, elogiou, comentou, reagiu ou votou. A última semana ainda está em andamento.
        </p>
      </figcaption>

      <div
        role="img"
        aria-label={`Pessoas ativas por semana, de ${formatWeekStart(weeks[0].weekStart)} até a semana atual`}
        className="relative ml-7 h-48"
      >
        {axisTicks.map((tick) => (
          <div
            key={tick}
            aria-hidden
            className="absolute inset-x-0 border-t border-border"
            style={{ bottom: `${(tick / axisMaximum) * 100}%` }}
          >
            <span className="absolute -top-2 -left-7 w-5 text-right text-xs leading-none text-muted-foreground tabular-nums">
              {tick}
            </span>
          </div>
        ))}
        <ol aria-hidden className="absolute inset-0 flex items-end gap-0.5">
          {weeks.map((week, weekIndex) => {
            const isCurrentWeek = weekIndex === lastWeekIndex;
            return (
              <li key={week.weekStart} className="group relative flex h-full flex-1 items-end justify-center">
                {week.activePeopleCount > 0 && (
                  <div
                    className={cn(
                      "w-full max-w-6 rounded-t-[4px] transition-colors duration-150",
                      isCurrentWeek ? "bg-primary/45 group-hover:bg-primary/60" : "bg-primary group-hover:bg-primary/85",
                    )}
                    style={{ height: `${(week.activePeopleCount / axisMaximum) * 100}%` }}
                  />
                )}
                <WeekTooltip
                  week={week}
                  isCurrentWeek={isCurrentWeek}
                  alignment={weekIndex < weeks.length / 3 ? "start" : weekIndex > (weeks.length * 2) / 3 ? "end" : "center"}
                />
              </li>
            );
          })}
        </ol>
      </div>

      <ol aria-hidden className="ml-7 flex gap-0.5 text-xs text-muted-foreground">
        {weeks.map((week, weekIndex) => (
          <li key={week.weekStart} className="relative h-4 flex-1">
            {(lastWeekIndex - weekIndex) % weeksBetweenLabels === 0 && (
              <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                {weekIndex === lastWeekIndex ? "Atual" : formatWeekStart(week.weekStart)}
              </span>
            )}
          </li>
        ))}
      </ol>

      <details className="text-sm">
        <summary className="w-fit cursor-pointer rounded-md text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
          Ver os números de cada semana
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 pr-3 font-medium">Semana de</th>
                <th className="px-3 py-2 text-right font-medium">Pessoas ativas</th>
                {ACTIVITY_COLUMNS.map(({ key, label }) => (
                  <th key={key} className="px-3 py-2 text-right font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, weekIndex) => (
                <tr key={week.weekStart} className="border-b last:border-0">
                  <td className="py-2 pr-3">
                    {formatWeekStart(week.weekStart)}
                    {weekIndex === lastWeekIndex && <span className="text-muted-foreground"> (atual)</span>}
                  </td>
                  <td className="px-3 py-2 text-right font-medium">{week.activePeopleCount}</td>
                  {ACTIVITY_COLUMNS.map(({ key }) => (
                    <td key={key} className="px-3 py-2 text-right">
                      {week[key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

type WeekTooltipProps = {
  week: WeeklyEngagement;
  isCurrentWeek: boolean;
  alignment: "start" | "center" | "end";
};

function WeekTooltip({ week, isCurrentWeek, alignment }: WeekTooltipProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute bottom-full z-10 mb-2 hidden w-48 rounded-lg bg-popover p-3 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 group-hover:block",
        alignment === "start" && "left-0",
        alignment === "center" && "left-1/2 -translate-x-1/2",
        alignment === "end" && "right-0",
      )}
    >
      <p className="text-muted-foreground">
        Semana de {formatWeekStart(week.weekStart)}
        {isCurrentWeek && ", em andamento"}
      </p>
      <p className="mt-0.5 text-sm font-semibold">{describePeople(week.activePeopleCount)}</p>
      <dl className="mt-2 space-y-1 tabular-nums">
        {ACTIVITY_COLUMNS.map(({ key, label }) => (
          <div key={key} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{week[key]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
