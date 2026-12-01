export const MAXIMUM_FEED_SEARCH_LENGTH = 100;

export function parseFeedSearch(requestedSearch: string | string[] | undefined) {
  return typeof requestedSearch === "string" ? requestedSearch.trim().slice(0, MAXIMUM_FEED_SEARCH_LENGTH) : "";
}
