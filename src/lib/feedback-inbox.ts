import { AUTHOR_COLUMNS, type FeedAuthor } from "@/lib/feed";
import type { FeedbackKind } from "@/lib/feedback";
import { createClient } from "@/lib/supabase/server";

export type FeedbackBox = "received" | "sent";

// Enough for years of feedback while keeping the page light; older ones stop showing past this.
const MAXIMUM_FEEDBACKS = 100;

export type FeedbackReply = {
  id: string;
  body: string;
  createdAt: string;
  author: FeedAuthor;
};

export type Feedback = {
  id: string;
  kind: FeedbackKind;
  body: string;
  createdAt: string;
  // The other person: who wrote it for received feedback, who got it for sent feedback.
  person: FeedAuthor;
  replies: FeedbackReply[];
};

type FeedbackRow = {
  id: string;
  kind: FeedbackKind;
  body: string;
  created_at: string;
  person: FeedAuthor;
  feedback_replies: { id: string; body: string; created_at: string; author: FeedAuthor }[];
};

export async function getFeedbacks(viewerId: string, box: FeedbackBox): Promise<Feedback[]> {
  const supabase = await createClient();
  const isReceived = box === "received";
  const { data: feedbackRows, error } = await supabase
    .from("feedbacks")
    .select(
      `id, kind, body, created_at, person:profiles!${isReceived ? "author_id" : "recipient_id"} (${AUTHOR_COLUMNS}),
      feedback_replies (id, body, created_at, author:profiles!author_id (${AUTHOR_COLUMNS}))`,
    )
    .eq(isReceived ? "recipient_id" : "author_id", viewerId)
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "feedback_replies", ascending: true })
    .limit(MAXIMUM_FEEDBACKS)
    .overrideTypes<FeedbackRow[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load the ${box} feedback of ${viewerId}: ${error.message}`);
  }

  const feedbacks = feedbackRows.map(({ created_at: createdAt, feedback_replies: replyRows, ...feedback }) => ({
    ...feedback,
    createdAt,
    replies: replyRows.map(({ created_at: replyCreatedAt, ...reply }) => ({ ...reply, createdAt: replyCreatedAt })),
  }));

  // A conversation with a new reply moves back to the top, like an inbox.
  return feedbacks.sort((first, second) => getLatestActivity(second).localeCompare(getLatestActivity(first)));
}

function getLatestActivity(feedback: Feedback) {
  return feedback.replies.at(-1)?.createdAt ?? feedback.createdAt;
}
