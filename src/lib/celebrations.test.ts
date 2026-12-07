import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCelebrationCalendar } from "@/lib/celebrations";
import type { BirthdayRow } from "@/lib/people";
import { createClient } from "@/lib/supabase/server";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

type CalendarPerson = {
  id: string;
  full_name: string;
  job_title: string | null;
  department: null;
  avatar_url: string | null;
  hire_date: string | null;
};

function buildPerson(id: string, hireDate: string | null): CalendarPerson {
  return { id, full_name: id, job_title: null, department: null, avatar_url: null, hire_date: hireDate };
}

// The database filters birthdays by month, so each test passes only the rows of the requested month.
function mockSupabase(people: CalendarPerson[], birthdays: BirthdayRow[]) {
  const supabase = {
    from: () => ({
      select: () => ({ is: () => ({ overrideTypes: async () => ({ data: people, error: null }) }) }),
    }),
    rpc: () => ({ eq: async () => ({ data: birthdays, error: null }) }),
  };
  vi.mocked(createClient).mockResolvedValue(supabase as unknown as Awaited<ReturnType<typeof createClient>>);
}

describe("getCelebrationCalendar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-02-10T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("moves 29 February to the 28th in non-leap years", async () => {
    mockSupabase([buildPerson("leap", "2020-02-29")], [{ profile_id: "leap", birth_month: 2, birth_day: 29 }]);

    const calendar = await getCelebrationCalendar("2027-02");

    expect(calendar.celebrations.map(({ kind, date, yearsCompleted }) => ({ kind, date, yearsCompleted }))).toEqual([
      { kind: "birthday", date: "2027-02-28", yearsCompleted: null },
      { kind: "work_anniversary", date: "2027-02-28", yearsCompleted: 7 },
    ]);
  });

  it("keeps 29 February in leap years", async () => {
    mockSupabase([buildPerson("leap", "2020-02-29")], []);

    const calendar = await getCelebrationCalendar("2028-02");

    expect(calendar.celebrations).toMatchObject([{ kind: "work_anniversary", date: "2028-02-29", yearsCompleted: 8 }]);
  });

  it("does not count the hiring year as an anniversary", async () => {
    mockSupabase([buildPerson("newcomer", "2027-02-01"), buildPerson("veteran", "2017-02-01")], []);

    const calendar = await getCelebrationCalendar("2027-02");

    expect(calendar.celebrations.map((celebration) => celebration.profileId)).toEqual(["veteran"]);
  });

  it("marks today's celebrations and sorts by day, then name", async () => {
    mockSupabase(
      [buildPerson("bruna", "2019-02-10"), buildPerson("ana", "2018-02-10"), buildPerson("carla", "2015-02-03")],
      [],
    );

    const calendar = await getCelebrationCalendar("2027-02");

    expect(calendar.today).toBe("2027-02-10");
    expect(calendar.celebrations.map(({ profileId, isToday }) => ({ profileId, isToday }))).toEqual([
      { profileId: "carla", isToday: false },
      { profileId: "ana", isToday: true },
      { profileId: "bruna", isToday: true },
    ]);
  });

  it("falls back to the current month for an invalid month", async () => {
    mockSupabase([], []);

    const calendar = await getCelebrationCalendar("2027-13");

    expect({ year: calendar.year, month: calendar.month }).toEqual({ year: 2027, month: 2 });
  });
});
