import { cache } from "react";
import { getCompanyMonthStart } from "@/lib/company-calendar";
import { getDepartmentLabel, type Department } from "@/lib/departments";
import { createClient } from "@/lib/supabase/server";

export type DepartmentRankingEntry = {
  department: Department;
  praiseCount: number;
  headcount: number;
  praisePerPerson: number;
};

type MonthlyPraiseRow = {
  praised_department: Department | null;
  recipient: { department: Department | null } | null;
};

// Ranks by praise per person, so small departments can stand out as much as large ones.
export const getMonthlyDepartmentRanking = cache(async (): Promise<DepartmentRankingEntry[]> => {
  const supabase = await createClient();
  const [praiseResult, peopleResult] = await Promise.all([
    supabase
      .from("posts")
      .select("praised_department, recipient:profiles!praised_user_id (department)")
      .eq("kind", "praise")
      .gte("created_at", getCompanyMonthStart())
      .overrideTypes<MonthlyPraiseRow[], { merge: false }>(),
    supabase
      .from("profiles")
      .select("department")
      .not("department", "is", null)
      .is("deactivated_at", null)
      .overrideTypes<{ department: Department }[], { merge: false }>(),
  ]);

  if (praiseResult.error) {
    throw new Error(`Failed to load this month's praise by department: ${praiseResult.error.message}`);
  }

  if (peopleResult.error) {
    throw new Error(`Failed to load department headcounts: ${peopleResult.error.message}`);
  }

  const headcounts = new Map<Department, number>();
  for (const { department } of peopleResult.data) {
    headcounts.set(department, (headcounts.get(department) ?? 0) + 1);
  }

  const praiseCounts = new Map<Department, number>();
  for (const praiseRow of praiseResult.data) {
    const department = praiseRow.praised_department ?? praiseRow.recipient?.department;
    if (department) {
      praiseCounts.set(department, (praiseCounts.get(department) ?? 0) + 1);
    }
  }

  return [...praiseCounts]
    .flatMap(([department, praiseCount]) => {
      const headcount = headcounts.get(department) ?? 0;
      return headcount > 0 ? [{ department, praiseCount, headcount, praisePerPerson: praiseCount / headcount }] : [];
    })
    .sort(
      (first, second) =>
        second.praisePerPerson - first.praisePerPerson ||
        second.praiseCount - first.praiseCount ||
        getDepartmentLabel(first.department).localeCompare(getDepartmentLabel(second.department)),
    );
});
