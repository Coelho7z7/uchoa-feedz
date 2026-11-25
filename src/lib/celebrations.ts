import { createClient } from "@/lib/supabase/server";

const CELEBRATION_WINDOW_IN_DAYS = 30;

export type CelebrationKind = "birthday" | "work_anniversary";

export type Celebration = {
  profileId: string;
  fullName: string;
  jobTitle: string | null;
  avatarUrl: string | null;
  kind: CelebrationKind;
  date: string;
  yearsCompleted: number | null;
  isToday: boolean;
};

type CelebrationRow = {
  profile_id: string;
  full_name: string;
  job_title: string | null;
  avatar_url: string | null;
  celebration_kind: CelebrationKind;
  celebration_date: string;
  years_completed: number | null;
  is_today: boolean;
};

export async function getUpcomingCelebrations(): Promise<Celebration[]> {
  const supabase = await createClient();
  const { data: celebrationRows, error } = await supabase
    .rpc("get_upcoming_celebrations", { days_ahead: CELEBRATION_WINDOW_IN_DAYS })
    .overrideTypes<CelebrationRow[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load upcoming celebrations: ${error.message}`);
  }

  return celebrationRows.map((celebrationRow) => ({
    profileId: celebrationRow.profile_id,
    fullName: celebrationRow.full_name,
    jobTitle: celebrationRow.job_title,
    avatarUrl: celebrationRow.avatar_url,
    kind: celebrationRow.celebration_kind,
    date: celebrationRow.celebration_date,
    yearsCompleted: celebrationRow.years_completed,
    isToday: celebrationRow.is_today,
  }));
}
