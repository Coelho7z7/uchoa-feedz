import { describe, expect, it } from "vitest";
import { MAXIMUM_FEED_SEARCH_LENGTH, parseFeedSearch } from "@/lib/feed-search";

describe("parseFeedSearch", () => {
  it("ignores missing or repeated searches", () => {
    expect(parseFeedSearch(undefined)).toBe("");
    expect(parseFeedSearch(["laje", "obra"])).toBe("");
  });

  it("drops control characters that would break the page", () => {
    expect(parseFeedSearch("\u0000")).toBe("");
    expect(parseFeedSearch(" la\u0000je\u007f ")).toBe("laje");
  });

  it("limits the search length", () => {
    expect(parseFeedSearch("a".repeat(MAXIMUM_FEED_SEARCH_LENGTH + 10))).toHaveLength(MAXIMUM_FEED_SEARCH_LENGTH);
  });
});
