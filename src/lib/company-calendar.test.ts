import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatDayAndMonth, getCompanyGreeting, getCompanyMonthStart, getCompanyToday } from "@/lib/company-calendar";

describe("company calendar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps the previous day until midnight in Brasília", () => {
    vi.setSystemTime(new Date("2026-12-01T02:59:00Z"));
    expect(getCompanyToday()).toBe("2026-11-30");

    vi.setSystemTime(new Date("2026-12-01T03:00:00Z"));
    expect(getCompanyToday()).toBe("2026-12-01");
  });

  it("starts the month at midnight in Brasília", () => {
    vi.setSystemTime(new Date("2026-12-01T02:59:00Z"));
    expect(getCompanyMonthStart()).toBe("2026-11-01T00:00:00-03:00");

    vi.setSystemTime(new Date("2026-12-01T03:00:00Z"));
    expect(getCompanyMonthStart()).toBe("2026-12-01T00:00:00-03:00");
  });

  it.each([
    ["2026-11-28T03:00:00Z", "Bom dia"],
    ["2026-11-28T14:59:00Z", "Bom dia"],
    ["2026-11-28T15:00:00Z", "Boa tarde"],
    ["2026-11-28T20:59:00Z", "Boa tarde"],
    ["2026-11-28T21:00:00Z", "Boa noite"],
    ["2026-11-29T02:59:00Z", "Boa noite"],
  ])("greets at %s (UTC) with %s", (instant, expectedGreeting) => {
    vi.setSystemTime(new Date(instant));
    expect(getCompanyGreeting()).toBe(expectedGreeting);
  });

  it("formats a database day without shifting it to another time zone", () => {
    expect(formatDayAndMonth("2026-03-01")).toBe("01/03");
    expect(formatDayAndMonth("2026-12-31")).toBe("31/12");
  });
});
