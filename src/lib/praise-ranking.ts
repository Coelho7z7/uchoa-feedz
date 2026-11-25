import { AUTHOR_COLUMNS, type FeedAuthor } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";

const RANKING_SIZE = 5;

export type PraiseRankingEntry = {
  recipient: FeedAuthor;
  praiseCount: number;
};

export type PraiseRanking = {
  monthStartDate: string;
  entries: PraiseRankingEntry[];
};

export async function getMonthlyPraiseRanking(): Promise<PraiseRanking> {
  const supabase = await createClient();
  const monthStartDate = getCurrentMonthStartDate();
  const { data: praiseRows, error } = await supabase
    .from("posts")
    .select(`recipient:profiles!praised_user_id (${AUTHOR_COLUMNS})`)
    .eq("kind", "praise")
    // The month follows the company's local calendar (Brasília time has no daylight saving time).
    .gte("created_at", `${monthStartDate}T00:00:00-03:00`)
    .overrideTypes<{ recipient: FeedAuthor }[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load the monthly praise ranking: ${error.message}`);
  }

  const entriesByRecipientId = new Map<string, PraiseRankingEntry>();
  for (const { recipient } of praiseRows) {
    const entry = entriesByRecipientId.get(recipient.id) ?? { recipient, praiseCount: 0 };
    entry.praiseCount += 1;
    entriesByRecipientId.set(recipient.id, entry);
  }

  const entries = [...entriesByRecipientId.values()]
    .sort(
      (first, second) =>
        second.praiseCount - first.praiseCount || first.recipient.full_name.localeCompare(second.recipient.full_name),
    )
    .slice(0, RANKING_SIZE);

  return { monthStartDate, entries };
}

function getCurrentMonthStartDate() {
  const yearAndMonth = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
  return `${yearAndMonth}-01`;
}
