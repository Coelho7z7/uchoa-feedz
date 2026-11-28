import { describe, expect, it } from "vitest";
import { normalizeForSearch } from "@/lib/search";

describe("normalizeForSearch", () => {
  it("ignores accents and case", () => {
    expect(normalizeForSearch("João da CONCEIÇÃO")).toBe("joao da conceicao");
    expect(normalizeForSearch("Água Ótima")).toBe(normalizeForSearch("agua otima"));
  });
});
