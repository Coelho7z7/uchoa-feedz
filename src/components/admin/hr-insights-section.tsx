import { RankedBarList } from "@/components/admin/ranked-bar-list";
import { WeeklyActivityChart } from "@/components/admin/weekly-activity-chart";
import { LinkTabs } from "@/components/link-tabs";
import { getDepartmentLabel } from "@/lib/departments";
import { DEFAULT_INSIGHT_WEEK_COUNT, INSIGHT_PERIODS, type HrInsights } from "@/lib/hr-insights";
import { getPraiseValueLabel } from "@/lib/praise";

const percentFormatter = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 });

function sumWeeks(insights: HrInsights, countWeek: (week: HrInsights["weeks"][number]) => number) {
  return insights.weeks.reduce((total, week) => total + countWeek(week), 0);
}

type HrInsightsSectionProps = {
  insights: HrInsights;
  weekCount: number;
  signedInPeopleCount: number;
};

export function HrInsightsSection({ insights, weekCount, signedInPeopleCount }: HrInsightsSectionProps) {
  const periodLabel = INSIGHT_PERIODS.find((period) => period.weekCount === weekCount)?.label ?? `${weekCount} semanas`;
  const praiseCount = sumWeeks(insights, (week) => week.praiseCount);
  const statTiles = [
    {
      label: "Pessoas ativas",
      value: String(insights.activePeopleCount),
      caption:
        signedInPeopleCount > 0
          ? `${percentFormatter.format(insights.activePeopleCount / signedInPeopleCount)} de quem já entrou (${signedInPeopleCount})`
          : "Ninguém entrou ainda",
    },
    { label: "Elogios", value: String(praiseCount), caption: "Para pessoas e setores" },
    {
      label: "Publicações",
      value: String(sumWeeks(insights, (week) => week.postCount)),
      caption: "Inclui enquetes e comunicados",
    },
    {
      label: "Interações",
      value: String(sumWeeks(insights, (week) => week.commentCount + week.reactionCount + week.voteCount)),
      caption: "Comentários, reações e votos",
    },
  ];

  return (
    <section aria-labelledby="insights-title" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="insights-title" className="text-lg font-semibold tracking-tight">
            Análises
          </h2>
          <p className="text-sm text-muted-foreground">
            Participação no Mural em {periodLabel}, contada em semanas inteiras. Feedbacks privados e humor ficam de fora.
          </p>
        </div>
        <LinkTabs
          label="Período das análises"
          tabs={INSIGHT_PERIODS.map((period) => ({
            href: period.weekCount === DEFAULT_INSIGHT_WEEK_COUNT ? "/admin" : `/admin?weeks=${period.weekCount}`,
            label: period.label,
            isActive: period.weekCount === weekCount,
          }))}
        />
      </div>

      <dl className="stagger-in grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statTiles.map((statTile) => (
          <div key={statTile.label} className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5">
            <dt className="text-sm text-muted-foreground">{statTile.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight">{statTile.value}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{statTile.caption}</dd>
          </div>
        ))}
      </dl>

      <WeeklyActivityChart weeks={insights.weeks} />

      <div className="grid gap-4 lg:grid-cols-2">
        <RankedBarList
          title="Elogios por valor"
          description="Qual valor da Uchôa foi mais reconhecido."
          emptyMessage="Nenhum elogio no período."
          bars={insights.praiseByValue.map(({ praiseValue, praiseCount: valueCount }) => ({
            key: praiseValue,
            label: getPraiseValueLabel(praiseValue),
            value: valueCount,
          }))}
        />
        <RankedBarList
          title="Elogios por setor"
          description="Elogios ao setor e às pessoas dele."
          emptyMessage="Nenhum elogio no período."
          bars={insights.praiseByDepartment.map(({ department, praiseCount: departmentCount }) => ({
            key: department ?? "none",
            label: department ? getDepartmentLabel(department) : "Sem setor",
            value: departmentCount,
          }))}
        />
      </div>
    </section>
  );
}
