import Link from "next/link";
import { getDepartmentHref, type Department } from "@/lib/departments";
import { cn } from "@/lib/utils";

export const DEPARTMENT_FEED_VIEWS = [
  { view: "praise", label: "Elogios para o time" },
  { view: "posts", label: "Publicações do time" },
] as const;

export type DepartmentFeedView = (typeof DEPARTMENT_FEED_VIEWS)[number]["view"];

type DepartmentFeedTabsProps = {
  department: Department;
  activeView: DepartmentFeedView;
};

export function DepartmentFeedTabs({ department, activeView }: DepartmentFeedTabsProps) {
  const departmentHref = getDepartmentHref(department);

  return (
    <nav aria-label="Publicações do setor" className="inline-flex rounded-full bg-background p-1 shadow-xs ring-1 ring-black/5">
      {DEPARTMENT_FEED_VIEWS.map(({ view, label }) => (
        <Link
          key={view}
          href={view === "praise" ? departmentHref : `${departmentHref}?view=${view}`}
          scroll={false}
          aria-current={view === activeView ? "page" : undefined}
          className={cn(
            "flex h-8 items-center rounded-full px-3.5 text-sm font-medium transition-[background-color,color] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            view === activeView ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
