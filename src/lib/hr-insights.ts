import type { Department } from "@/lib/departments";
import type { PraiseValue } from "@/lib/praise";
import { createClient } from "@/lib/supabase/server";

export const INSIGHT_PERIODS = [
  { weekCount: 4, label: "4 semanas" },
  { weekCount: 12, label: "3 meses" },
  { weekCount: 26, label: "6 meses" },
] as const;

export const DEFAULT_INSIGHT_WEEK_COUNT = 12;

export type WeeklyEngagement = {
  weekStart: string;
  postCount: number;
  praiseCount: number;
  commentCount: number;
  reactionCount: number;
  voteCount: number;
  activePeopleCount: number;
};

export type HrInsights = {
  weeks: WeeklyEngagement[];
  activePeopleCount: number;
  praiseByValue: { praiseValue: PraiseValue; praiseCount: number }[];
  praiseByDepartment: { department: Department | null; praiseCount: number }[];
};

type HrInsightsResult = {
  weeks: {
    week_start: string;
    post_count: number;
    praise_count: number;
    comment_count: number;
    reaction_count: number;
    vote_count: number;
    active_people_count: number;
  }[];
  active_people_count: number;
  praise_by_value: { praise_value: PraiseValue; praise_count: number }[];
  praise_by_department: { department: Department | null; praise_count: number }[];
};

export function parseInsightWeekCount(requestedWeekCount: string | string[] | undefined) {
  const weekCount = Number(requestedWeekCount);
  return INSIGHT_PERIODS.some((period) => period.weekCount === weekCount) ? weekCount : DEFAULT_INSIGHT_WEEK_COUNT;
}

export async function getHrInsights(weekCount: number): Promise<HrInsights> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_hr_insights", { week_count: weekCount });

  if (error) {
    throw new Error(`Failed to load the HR insights for ${weekCount} weeks: ${error.message}`);
  }

  const insights = data as HrInsightsResult;
  return {
    weeks: insights.weeks.map((week) => ({
      weekStart: week.week_start,
      postCount: week.post_count,
      praiseCount: week.praise_count,
      commentCount: week.comment_count,
      reactionCount: week.reaction_count,
      voteCount: week.vote_count,
      activePeopleCount: week.active_people_count,
    })),
    activePeopleCount: insights.active_people_count,
    praiseByValue: insights.praise_by_value
      .map(({ praise_value: praiseValue, praise_count: praiseCount }) => ({ praiseValue, praiseCount }))
      .sort((first, second) => second.praiseCount - first.praiseCount),
    praiseByDepartment: insights.praise_by_department
      .map(({ department, praise_count: praiseCount }) => ({ department, praiseCount }))
      .sort((first, second) => second.praiseCount - first.praiseCount),
  };
}
