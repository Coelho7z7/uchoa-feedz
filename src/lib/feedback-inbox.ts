import { AUTHOR_COLUMNS, type FeedAuthor } from "@/lib/feed";
import type { FeedbackKind } from "@/lib/feedback";
import { createClient } from "@/lib/supabase/server";

export type FeedbackBox = "received" | "sent";

export type Feedback = {
  id: string;
  kind: FeedbackKind;
  body: string;
  createdAt: string;
  // The other person: who wrote it for received feedback, who got it for sent feedback.
  person: FeedAuthor;
};

type FeedbackRow = {
  id: string;
  kind: FeedbackKind;
  body: string;
  created_at: string;
  person: FeedAuthor;
};

export async function getFeedbacks(viewerId: string, box: FeedbackBox): Promise<Feedback[]> {
  const supabase = await createClient();
  const isReceived = box === "received";
  const { data: feedbackRows, error } = await supabase
    .from("feedbacks")
    .select(
      `id, kind, body, created_at, person:profiles!${isReceived ? "author_id" : "recipient_id"} (${AUTHOR_COLUMNS})`,
    )
    .eq(isReceived ? "recipient_id" : "author_id", viewerId)
    .order("created_at", { ascending: false })
    .overrideTypes<FeedbackRow[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load the ${box} feedback of ${viewerId}: ${error.message}`);
  }

  return feedbackRows.map(({ created_at: createdAt, ...feedback }) => ({ ...feedback, createdAt }));
}
