import { getCompanyToday } from "@/lib/company-calendar";
import { AUTHOR_COLUMNS, type FeedAuthor } from "@/lib/feed";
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

export async function getPraiseSuggestions(viewerId: string): Promise<FeedAuthor[]> {
  const supabase = await createClient();
  const recentPraiseSince = new Date(Date.now() - RECENT_PRAISE_PERIOD_IN_DAYS * DAY_IN_MILLISECONDS).toISOString();
  const [colleaguesResult, praiseResult] = await Promise.all([
    supabase.from("profiles").select(AUTHOR_COLUMNS).neq("id", viewerId).overrideTypes<FeedAuthor[], { merge: false }>(),
    supabase
      .from("posts")
      .select("praised_user_id")
      .eq("author_id", viewerId)
      .eq("kind", "praise")
      .gte("created_at", recentPraiseSince)
      .overrideTypes<{ praised_user_id: string | null }[], { merge: false }>(),
  ]);

  if (colleaguesResult.error) {
    throw new Error(`Failed to load colleagues to suggest: ${colleaguesResult.error.message}`);
  }

  if (praiseResult.error) {
    throw new Error(`Failed to load the recent praise of ${viewerId}: ${praiseResult.error.message}`);
  }

  const recentlyPraisedIds = new Set(praiseResult.data.map((praise) => praise.praised_user_id));
  return pickForToday(colleaguesResult.data.filter((colleague) => !recentlyPraisedIds.has(colleague.id)));
}

export async function getNewcomers(viewerId: string): Promise<FeedAuthor[]> {
  const supabase = await createClient();
  const newcomersSince = new Date(Date.now() - NEWCOMER_PERIOD_IN_DAYS * DAY_IN_MILLISECONDS).toISOString().slice(0, 10);
  const { data: newcomers, error } = await supabase
    .from("profiles")
    .select(AUTHOR_COLUMNS)
    .neq("id", viewerId)
    .gte("hire_date", newcomersSince)
    .lte("hire_date", getCompanyToday())
    .order("hire_date", { ascending: false })
    .limit(MAXIMUM_SUGGESTIONS)
    .overrideTypes<FeedAuthor[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load the newcomers: ${error.message}`);
  }

  return newcomers;
}
