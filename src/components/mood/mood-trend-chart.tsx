import { formatDayAndMonth } from "@/lib/company-calendar";
import { getMood, isMoodValue, MOODS } from "@/lib/mood";
import type { MoodTrendWeek } from "@/lib/mood-checkins";
import { cn } from "@/lib/utils";

const averageMoodFormatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const LOWEST_MOOD = 1;
const HIGHEST_MOOD = 5;

function getHeightPercent(averageMood: number) {
  return ((averageMood - LOWEST_MOOD) / (HIGHEST_MOOD - LOWEST_MOOD)) * 100;
}

function describeAverageMood(averageMood: number) {
  const roundedMood = Math.round(averageMood);
  const mood = isMoodValue(roundedMood) ? getMood(roundedMood) : null;
  return `${averageMoodFormatter.format(averageMood)}${mood ? ` ${mood.emoji} ${mood.label}` : ""}`;
}

// Consecutive weeks with an average are joined by a line; a hidden week breaks it.
function getLineSegments(weeks: MoodTrendWeek[]) {
  const segments: string[][] = [[]];
  weeks.forEach((week, weekIndex) => {
    if (week.averageMood === null) {
      segments.push([]);
      return;
    }
    const x = ((weekIndex + 0.5) / weeks.length) * 100;
    segments[segments.length - 1].push(`${x},${100 - getHeightPercent(week.averageMood)}`);
  });
  return segments.filter((segment) => segment.length > 1);
}

type MoodTrendChartProps = {
  weeks: MoodTrendWeek[];
};

export function MoodTrendChart({ weeks }: MoodTrendChartProps) {
  const lastWeekIndex = weeks.length - 1;
  const hasAnyAverage = weeks.some((week) => week.averageMood !== null);

  return (
    <figure className="space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5">
      <figcaption>
        <p className="font-semibold">Humor da empresa por semana</p>
        <p className="text-sm text-muted-foreground">
          Média das últimas {weeks.length} semanas, de 1 a 5. Semanas com menos de 3 pessoas ficam em branco.
        </p>
      </figcaption>

      {!hasAnyAverage ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Ainda não há semanas com respostas suficientes.</p>
      ) : (
        <>
          <div role="img" aria-label="Humor médio da empresa por semana" className="relative ml-7 h-40">
            {MOODS.map((mood) => (
              <div
                key={mood.value}
                aria-hidden
                className="absolute inset-x-0 border-t border-border"
                style={{ bottom: `${getHeightPercent(mood.value)}%` }}
              >
                <span className="absolute -top-2 -left-7 w-5 text-right text-xs leading-none text-muted-foreground tabular-nums">
                  {mood.value}
                </span>
              </div>
            ))}
            <svg
              aria-hidden
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {getLineSegments(weeks).map((segment) => (
                <polyline
                  key={segment[0]}
                  points={segment.join(" ")}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-primary"
                />
              ))}
            </svg>
            <ol aria-hidden className="absolute inset-0 flex">
              {weeks.map((week, weekIndex) => (
                <li key={week.weekStart} className="group relative h-full flex-1">
                  {week.averageMood !== null && (
                    <span
                      className={cn(
                        "absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-background transition-transform duration-150 group-hover:scale-125",
                        weekIndex === lastWeekIndex ? "bg-primary/60" : "bg-primary",
                      )}
                      style={{ bottom: `${getHeightPercent(week.averageMood)}%` }}
                    />
                  )}
                  <div
                    className={cn(
                      "pointer-events-none absolute bottom-full z-10 mb-2 hidden w-44 rounded-lg bg-popover p-3 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 group-hover:block",
                      weekIndex < weeks.length / 3
                        ? "left-0"
                        : weekIndex > (weeks.length * 2) / 3
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <p className="text-muted-foreground">
                      Semana de {formatDayAndMonth(week.weekStart)}
                      {weekIndex === lastWeekIndex && ", em andamento"}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {week.averageMood === null ? "Menos de 3 pessoas responderam" : describeAverageMood(week.averageMood)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <ol aria-hidden className="ml-7 flex text-xs text-muted-foreground">
            {weeks.map((week, weekIndex) => (
              <li key={week.weekStart} className="relative h-4 flex-1">
                {(lastWeekIndex - weekIndex) % 2 === 0 && (
                  <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                    {weekIndex === lastWeekIndex ? "Atual" : formatDayAndMonth(week.weekStart)}
                  </span>
                )}
              </li>
            ))}
          </ol>

          <details className="text-sm">
            <summary className="w-fit cursor-pointer rounded-md text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
              Ver as médias de cada semana
            </summary>
            <table className="mt-3 w-full text-left tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2 pr-3 font-medium">Semana de</th>
                  <th className="py-2 text-right font-medium">Média</th>
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, weekIndex) => (
                  <tr key={week.weekStart} className="border-b last:border-0">
                    <td className="py-2 pr-3">
                      {formatDayAndMonth(week.weekStart)}
                      {weekIndex === lastWeekIndex && <span className="text-muted-foreground"> (atual)</span>}
                    </td>
                    <td className="py-2 text-right">
                      {week.averageMood === null ? (
                        <span className="text-muted-foreground">Poucas respostas</span>
                      ) : (
                        describeAverageMood(week.averageMood)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </figure>
  );
}
