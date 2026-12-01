import { DEPARTMENT_STYLES } from "@/components/department-badge";
import type { DepartmentTeam } from "@/lib/department-team";
import { getDepartmentLabel, type Department } from "@/lib/departments";
import { cn } from "@/lib/utils";

type DepartmentHeaderProps = {
  department: Department;
  team: DepartmentTeam;
};

export function DepartmentHeader({ department, team }: DepartmentHeaderProps) {
  const { icon: DepartmentIcon, badgeClassName, bannerClassName } = DEPARTMENT_STYLES[department];
  const stats = [
    { label: team.members.length === 1 ? "Pessoa" : "Pessoas", value: team.members.length },
    { label: team.praiseReceivedCount === 1 ? "Elogio recebido" : "Elogios recebidos", value: team.praiseReceivedCount },
    { label: team.postCount === 1 ? "Publicação" : "Publicações", value: team.postCount },
  ];

  return (
    <section className="overflow-hidden rounded-2xl bg-background shadow-xs ring-1 ring-foreground/5">
      <div aria-hidden className={cn("relative h-28 overflow-hidden bg-linear-to-br sm:h-32", bannerClassName)}>
        <DepartmentIcon
          className="absolute -bottom-12 right-4 size-48 -rotate-12 text-white/20 sm:right-12"
          strokeWidth={1.5}
        />
      </div>
      <div className="flex flex-col gap-5 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-6">
        <div>
          <span
            className={cn(
              "relative -mt-10 flex size-20 items-center justify-center rounded-2xl ring-4 ring-background",
              badgeClassName,
            )}
          >
            <DepartmentIcon aria-hidden className="size-9" strokeWidth={1.75} />
          </span>
          <p className="mt-4 text-sm text-muted-foreground">Setor</p>
          <h2 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">
            {getDepartmentLabel(department)}
          </h2>
        </div>
        <dl className="flex gap-6 sm:gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
