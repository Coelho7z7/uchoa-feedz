import { cache } from "react";
import { getCompanyToday } from "@/lib/company-calendar";
import type { Department } from "@/lib/departments";
import type { MoodValue } from "@/lib/mood";
import { createClient } from "@/lib/supabase/server";

// Must match the fixed window in the get_mood_summary database function.
const MOOD_SUMMARY_PERIOD_IN_DAYS = 30;

export type MoodSummaryRow = {
  department: Department | null;
  isCompanyTotal: boolean;
  peopleCount: number;
  checkinCount: number;
  averageMood: number;
};

type MoodSummaryResultRow = {
  department: Department | null;
  is_company_total: boolean;
  people_count: number;
  checkin_count: number;
  average_mood: number;
};

// The Mural asks for it twice in one request: once for phones and once for the side column.
export const getTodayMood = cache(async (viewerId: string): Promise<MoodValue | null> => {
  const supabase = await createClient();
  const { data: checkin, error } = await supabase
    .from("mood_checkins")
    .select("mood")
    .eq("user_id", viewerId)
    .eq("checkin_date", getCompanyToday())
    .maybeSingle<{ mood: MoodValue }>();

  if (error) {
    throw new Error(`Failed to load today's mood of ${viewerId}: ${error.message}`);
  }

  return checkin?.mood ?? null;
});

export async function getMoodSummary(): Promise<{ periodInDays: number; rows: MoodSummaryRow[] }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_mood_summary");

  if (error) {
    throw new Error(`Failed to load the mood summary: ${error.message}`);
  }

  const summaryRows: MoodSummaryResultRow[] = data ?? [];
  return {
    periodInDays: MOOD_SUMMARY_PERIOD_IN_DAYS,
    rows: summaryRows.map((summaryRow) => ({
      department: summaryRow.department,
      isCompanyTotal: summaryRow.is_company_total,
      peopleCount: Number(summaryRow.people_count),
      checkinCount: Number(summaryRow.checkin_count),
      averageMood: Number(summaryRow.average_mood),
    })),
  };
}

export type MoodTrendWeek = {
  weekStart: string;
  // Null when fewer than 3 people answered that week, so nobody can be identified.
  averageMood: number | null;
};

export async function getMoodTrend(): Promise<MoodTrendWeek[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_mood_trend");

  if (error) {
    throw new Error(`Failed to load the mood trend: ${error.message}`);
  }

  const trendRows: { week_start: string; average_mood: number | null }[] = data ?? [];
  return trendRows.map((trendRow) => ({
    weekStart: trendRow.week_start,
    averageMood: trendRow.average_mood === null ? null : Number(trendRow.average_mood),
  }));
}
