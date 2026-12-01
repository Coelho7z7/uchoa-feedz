import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { DEPARTMENT_STYLES } from "@/components/department-badge";
import { getMonthlyDepartmentRanking } from "@/lib/department-ranking";
import { DEPARTMENTS, getDepartmentHref } from "@/lib/departments";
import { getPeople } from "@/lib/people";
import { cn } from "@/lib/utils";

export default function DepartmentsPage() {
  return (
    <AppShell activeHref="/departments">
      <main className="flex-1">
        <Suspense fallback={<DepartmentsSkeleton />}>
          <DepartmentList />
        </Suspense>
      </main>
    </AppShell>
  );
}

function describeHeadcount(headcount: number) {
  return headcount === 1 ? "1 pessoa" : `${headcount} pessoas`;
}

function describeMonthlyPraise(praiseCount: number) {
  return praiseCount === 1 ? "1 elogio este mês" : `${praiseCount} elogios este mês`;
}

async function DepartmentList() {
  const [people, ranking] = await Promise.all([getPeople(), getMonthlyDepartmentRanking()]);
  const staffedDepartments = DEPARTMENTS.flatMap(({ value, label }) => {
    const headcount = people.filter((person) => person.department === value).length;
    const praiseCount = ranking.find((entry) => entry.department === value)?.praiseCount ?? 0;
    return headcount > 0 ? [{ value, label, headcount, praiseCount }] : [];
  });

  if (staffedDepartments.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="font-semibold">Nenhum setor tem pessoas ainda</p>
        <p className="mt-1 text-sm text-muted-foreground">O RH define o setor de cada pessoa no painel.</p>
      </div>
    );
  }

  return (
    <ul>
      {staffedDepartments.map(({ value, label, headcount, praiseCount }) => {
        const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[value];
        return (
          <li key={value}>
            <Link
              href={getDepartmentHref(value)}
              className="flex items-center gap-3 border-b px-4 py-3 transition-colors duration-150 outline-none hover:bg-foreground/3 focus-visible:bg-foreground/5"
            >
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", badgeClassName)}>
                <DepartmentIcon aria-hidden className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{label}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {describeHeadcount(headcount)}
                  {praiseCount > 0 && ` · ${describeMonthlyPraise(praiseCount)}`}
                </span>
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function DepartmentsSkeleton() {
  return (
    <div className="animate-pulse">
      {Array.from({ length: 6 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="flex items-center gap-3 border-b px-4 py-3">
          <div className="size-10 rounded-xl bg-muted" />
          <div className="h-4 w-40 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
