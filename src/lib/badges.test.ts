import { describe, expect, it } from "vitest";
import { countCompletedYears } from "@/lib/badges";

describe("countCompletedYears", () => {
  it("completes a year only on the anniversary", () => {
    expect(countCompletedYears("2021-11-28", "2026-11-27")).toBe(4);
    expect(countCompletedYears("2021-11-28", "2026-11-28")).toBe(5);
  });

  it("counts nothing during the first year", () => {
    expect(countCompletedYears("2026-03-10", "2026-11-28")).toBe(0);
    expect(countCompletedYears("2025-12-01", "2026-11-28")).toBe(0);
  });

  it("never goes negative for a future hire date", () => {
    expect(countCompletedYears("2027-01-15", "2026-11-28")).toBe(0);
  });
});
