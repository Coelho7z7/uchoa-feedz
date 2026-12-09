import { cache } from "react";
import { getCompanyToday } from "@/lib/company-calendar";
import type { FeedAuthor } from "@/lib/feed";
import type { BirthdayRow } from "@/lib/people";
import { createClient } from "@/lib/supabase/server";

const CELEBRATION_WINDOW_IN_DAYS = 30;
const YEAR_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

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

export const getUpcomingCelebrations = cache(async (): Promise<Celebration[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_upcoming_celebrations", { days_ahead: CELEBRATION_WINDOW_IN_DAYS });

  if (error) {
    throw new Error(`Failed to load upcoming celebrations: ${error.message}`);
  }

  const celebrationRows = (data ?? []) as CelebrationRow[];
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
});

export type CelebrationCalendar = {
  year: number;
  month: number;
  today: string;
  celebrations: Celebration[];
};

type CalendarPersonRow = FeedAuthor & {
  hire_date: string | null;
};

export async function getCelebrationCalendar(requestedMonth: string | undefined): Promise<CelebrationCalendar> {
  const supabase = await createClient();
  const today = getCompanyToday();
  const yearMonth = requestedMonth && YEAR_MONTH_PATTERN.test(requestedMonth) ? requestedMonth : today.slice(0, 7);
  const [year, month] = yearMonth.split("-").map(Number);

  const [peopleResult, birthdaysResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, job_title, avatar_url, hire_date")
      .is("deactivated_at", null)
      .overrideTypes<CalendarPersonRow[], { merge: false }>(),
    supabase.rpc("get_birthdays").eq("birth_month", month),
  ]);

  if (peopleResult.error) {
    throw new Error(`Failed to load people for the celebrations calendar: ${peopleResult.error.message}`);
  }

  if (birthdaysResult.error) {
    throw new Error(`Failed to load birthdays for the celebrations calendar: ${birthdaysResult.error.message}`);
  }

  const people = peopleResult.data;
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const birthdayRows: BirthdayRow[] = birthdaysResult.data ?? [];

  const birthdays = birthdayRows.flatMap((birthdayRow) => {
    const person = peopleById.get(birthdayRow.profile_id);
    return person ? [buildCelebration(person, "birthday", year, month, birthdayRow.birth_day, null, today)] : [];
  });

  const workAnniversaries = people.flatMap((person) => {
    if (!person.hire_date) {
      return [];
    }

    const [hireYear, hireMonth, hireDay] = person.hire_date.split("-").map(Number);
    // The hiring year itself is not an anniversary yet.
    if (hireMonth !== month || hireYear >= year) {
      return [];
    }

    return [buildCelebration(person, "work_anniversary", year, month, hireDay, year - hireYear, today)];
  });

  const celebrations = [...birthdays, ...workAnniversaries].sort(
    (first, second) => first.date.localeCompare(second.date) || first.fullName.localeCompare(second.fullName),
  );

  return { year, month, today, celebrations };
}

function buildCelebration(
  person: FeedAuthor,
  kind: CelebrationKind,
  year: number,
  month: number,
  day: number,
  yearsCompleted: number | null,
  today: string,
): Celebration {
  // People born or hired on 29 February celebrate on the 28th in non-leap years.
  const lastDayOfMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const date = [year, month, Math.min(day, lastDayOfMonth)].map((part) => String(part).padStart(2, "0")).join("-");

  return {
    profileId: person.id,
    fullName: person.full_name,
    jobTitle: person.job_title,
    avatarUrl: person.avatar_url,
    kind,
    date,
    yearsCompleted,
    isToday: date === today,
  };
}
