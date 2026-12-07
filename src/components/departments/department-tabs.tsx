import { LinkTabs } from "@/components/link-tabs";
import { getDepartmentHref, type Department } from "@/lib/departments";

export const DEPARTMENT_VIEWS = [
  { view: "praise", label: "Elogios" },
  { view: "posts", label: "Publicações" },
  { view: "people", label: "Pessoas" },
  { view: "badges", label: "Conquistas" },
] as const;

export type DepartmentView = (typeof DEPARTMENT_VIEWS)[number]["view"];

export function parseDepartmentView(requestedView: string | string[] | undefined): DepartmentView {
  return DEPARTMENT_VIEWS.find(({ view }) => view === requestedView)?.view ?? "praise";
}

type DepartmentTabsProps = {
  department: Department;
  activeView: DepartmentView;
};

export function DepartmentTabs({ department, activeView }: DepartmentTabsProps) {
  const departmentHref = getDepartmentHref(department);

  return (
    <LinkTabs
      label="Seções do setor"
      tabs={DEPARTMENT_VIEWS.map(({ view, label }) => ({
        href: view === "praise" ? departmentHref : `${departmentHref}?view=${view}`,
        label,
        isActive: view === activeView,
      }))}
    />
  );
}
