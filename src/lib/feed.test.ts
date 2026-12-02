import { describe, expect, it } from "vitest";
import { escapeRegexPattern, FEED_PAGE_SIZE, parseFeedSize, splitFeedPage } from "@/lib/feed";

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

describe("splitFeedPage", () => {
  const fetchPosts = (count: number) => Array.from({ length: count }, (_, index) => index);

  it("offers more only when a post past the page exists, without showing it", () => {
    expect(splitFeedPage(fetchPosts(31), 30)).toEqual({ posts: fetchPosts(30), canLoadMore: true });
  });

  it("does not offer more when exactly one page exists", () => {
    expect(splitFeedPage(fetchPosts(30), 30)).toEqual({ posts: fetchPosts(30), canLoadMore: false });
    expect(splitFeedPage(fetchPosts(12), 30)).toEqual({ posts: fetchPosts(12), canLoadMore: false });
  });

  it("never offers more past the maximum", () => {
    expect(splitFeedPage(fetchPosts(301), 300).canLoadMore).toBe(false);
  });
});

describe("escapeRegexPattern", () => {
  it("makes every special character match literally", () => {
    const search = "conc*laje 50% a_b (1+1)? [x] {2} ^$ | . \\";
    const pattern = new RegExp(escapeRegexPattern(search));

    expect(pattern.test(`Nota: ${search}`)).toBe(true);
    expect(pattern.test("Concretagem da laje")).toBe(false);
  });

  it("leaves plain text untouched", () => {
    expect(escapeRegexPattern("Concretagem da laje")).toBe("Concretagem da laje");
  });
});
