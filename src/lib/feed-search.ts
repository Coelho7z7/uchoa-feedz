export const MAXIMUM_FEED_SEARCH_LENGTH = 100;

export function parseFeedSearch(requestedSearch: string | string[] | undefined) {
  if (typeof requestedSearch !== "string") {
    return "";
  }

  return requestedSearch.replace(/\p{Cc}/gu, "").trim().slice(0, MAXIMUM_FEED_SEARCH_LENGTH);
}
