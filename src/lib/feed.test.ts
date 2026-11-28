import { describe, expect, it } from "vitest";
import { canLoadMorePosts, FEED_PAGE_SIZE, parseFeedSize } from "@/lib/feed";

describe("parseFeedSize", () => {
  it.each([undefined, "", "abc", "-60", "30.5", "10"])("falls back to one page for %j", (requestedSize) => {
    expect(parseFeedSize(requestedSize)).toBe(FEED_PAGE_SIZE);
  });

  it("rounds up to whole pages", () => {
    expect(parseFeedSize("45")).toBe(60);
    expect(parseFeedSize("60")).toBe(60);
  });

  it("never loads more than the maximum", () => {
    expect(parseFeedSize("100000")).toBe(300);
  });
});

describe("canLoadMorePosts", () => {
  it("offers more only when the page came back full and below the maximum", () => {
    expect(canLoadMorePosts(30, 30)).toBe(true);
    expect(canLoadMorePosts(30, 12)).toBe(false);
    expect(canLoadMorePosts(300, 300)).toBe(false);
  });
});
