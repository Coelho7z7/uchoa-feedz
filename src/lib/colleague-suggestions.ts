import { getCompanyToday } from "@/lib/company-calendar";
import { getColleagues, type FeedAuthor } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";

const MAXIMUM_SUGGESTIONS = 3;
// Someone praised within this period has been recognized recently, so the card suggests other people.
const RECENT_PRAISE_PERIOD_IN_DAYS = 90;
// People hired within this period are still new to the team.
const NEWCOMER_PERIOD_IN_DAYS = 60;
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

function hashText(text: string) {
  let hash = 0;
  for (const character of text) {
    hash = (hash * 31 + character.charCodeAt(0)) | 0;
  }
  return hash;
}

// The same colleagues show all day, and a different set the next day.
function pickForToday<Item extends { id: string }>(items: Item[]) {
  const today = getCompanyToday();
  return [...items]
    .sort((first, second) => hashText(today + first.id) - hashText(today + second.id))
    .slice(0, MAXIMUM_SUGGESTIONS);
}

export type ColleagueSuggestions = {
  newcomers: FeedAuthor[];
  praiseSuggestions: FeedAuthor[];
};

// Each person shows in only one card: newcomers come first, and nobody in hiddenPersonIds is suggested.
export async function getColleagueSuggestions(viewerId: string, hiddenPersonIds: string[]): Promise<ColleagueSuggestions> {
  const supabase = await createClient();
  const recentPraiseSince = new Date(Date.now() - RECENT_PRAISE_PERIOD_IN_DAYS * DAY_IN_MILLISECONDS).toISOString();
  const newcomersSince = new Date(Date.now() - NEWCOMER_PERIOD_IN_DAYS * DAY_IN_MILLISECONDS).toISOString().slice(0, 10);
  const [colleagues, newcomersResult, praiseResult] = await Promise.all([
    getColleagues(viewerId),
    supabase
      .from("profiles")
      .select("id")
      .gte("hire_date", newcomersSince)
      .lte("hire_date", getCompanyToday())
      .order("hire_date", { ascending: false })
      .overrideTypes<{ id: string }[], { merge: false }>(),
    supabase
      .from("posts")
      .select("praised_user_id")
      .eq("author_id", viewerId)
      .eq("kind", "praise")
      .gte("created_at", recentPraiseSince)
      .overrideTypes<{ praised_user_id: string | null }[], { merge: false }>(),
  ]);

  if (newcomersResult.error) {
    throw new Error(`Failed to load the newcomers: ${newcomersResult.error.message}`);
  }

  if (praiseResult.error) {
    throw new Error(`Failed to load the recent praise of ${viewerId}: ${praiseResult.error.message}`);
  }

  const shownPersonIds = new Set(hiddenPersonIds);
  const colleaguesById = new Map(colleagues.map((colleague) => [colleague.id, colleague]));
  const newcomers = newcomersResult.data
    .flatMap(({ id }) => (shownPersonIds.has(id) ? [] : (colleaguesById.get(id) ?? [])))
    .slice(0, MAXIMUM_SUGGESTIONS);
  for (const newcomer of newcomers) {
    shownPersonIds.add(newcomer.id);
  }

  const recentlyPraisedIds = new Set(praiseResult.data.map((praise) => praise.praised_user_id));
  const praiseSuggestions = pickForToday(
    colleagues.filter((colleague) => !shownPersonIds.has(colleague.id) && !recentlyPraisedIds.has(colleague.id)),
  );

  return { newcomers, praiseSuggestions };
}
