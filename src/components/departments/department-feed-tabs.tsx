import { LinkTabs } from "@/components/link-tabs";
import { getDepartmentHref, type Department } from "@/lib/departments";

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
    <LinkTabs
      label="Publicações do setor"
      tabs={DEPARTMENT_FEED_VIEWS.map(({ view, label }) => ({
        href: view === "praise" ? departmentHref : `${departmentHref}?view=${view}`,
        label,
        isActive: view === activeView,
      }))}
    />
  );
}
