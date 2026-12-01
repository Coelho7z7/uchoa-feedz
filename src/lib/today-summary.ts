import { cache } from "react";
import { getUpcomingCelebrations } from "@/lib/celebrations";
import { createClient } from "@/lib/supabase/server";

// Polls older than this have usually been decided, so they stop asking for a vote.
const OPEN_POLL_PERIOD_IN_DAYS = 14;
// Older announcements have usually been acted on, so they stop asking for a confirmation.
const PENDING_ANNOUNCEMENT_PERIOD_IN_DAYS = 30;
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

export type TodayItemKind =
  | "praise"
  | "feedback"
  | "feedback_reply"
  | "mention"
  | "poll"
  | "announcement"
  | "birthday"
  | "work_anniversary";

type UnreadNotificationRow = {
  kind: "praise" | "department_praise" | "feedback" | "feedback_reply" | "mention";
  post_id: string | null;
  feedback: { recipient_id: string } | null;
};

export type TodayItem = {
  key: string;
  kind: TodayItemKind;
  label: string;
  href: string;
};

function pluralize(count: number, singular: string, plural: string) {
  return count === 1 ? `1 ${singular}` : `${count} ${plural}`;
}

export const getTodaySummary = cache(async (viewerId: string): Promise<TodayItem[]> => {
  const supabase = await createClient();
  const openPollsSince = new Date(Date.now() - OPEN_POLL_PERIOD_IN_DAYS * DAY_IN_MILLISECONDS).toISOString();
  const pendingAnnouncementsSince = new Date(
    Date.now() - PENDING_ANNOUNCEMENT_PERIOD_IN_DAYS * DAY_IN_MILLISECONDS,
  ).toISOString();
  const [notificationsResult, pollsResult, announcementsResult, celebrations] = await Promise.all([
    supabase
      .from("notifications")
      .select("kind, post_id, feedback:feedbacks (recipient_id)")
      .eq("recipient_id", viewerId)
      .is("read_at", null)
      .in("kind", ["praise", "department_praise", "feedback", "feedback_reply", "mention"])
      .order("created_at", { ascending: false })
      .overrideTypes<UnreadNotificationRow[], { merge: false }>(),
    supabase
      .from("posts")
      .select("id, poll_votes!poll_votes_post_id_fkey (user_id)")
      .eq("kind", "poll")
      .neq("author_id", viewerId)
      .gte("created_at", openPollsSince)
      .order("created_at", { ascending: false })
      .overrideTypes<{ id: string; poll_votes: { user_id: string }[] }[], { merge: false }>(),
    supabase
      .from("posts")
      .select("id, announcement_reads (user_id)")
      .eq("kind", "announcement")
      .neq("author_id", viewerId)
      .gte("created_at", pendingAnnouncementsSince)
      .order("created_at", { ascending: false })
      .overrideTypes<{ id: string; announcement_reads: { user_id: string }[] }[], { merge: false }>(),
    getUpcomingCelebrations(),
  ]);

  if (notificationsResult.error) {
    throw new Error(`Failed to load the unread notifications of ${viewerId}: ${notificationsResult.error.message}`);
  }

  if (pollsResult.error) {
    throw new Error(`Failed to load the open polls: ${pollsResult.error.message}`);
  }

  if (announcementsResult.error) {
    throw new Error(`Failed to load the recent announcements: ${announcementsResult.error.message}`);
  }

  const items: TodayItem[] = [];
  const unreadNotifications = notificationsResult.data;
  const unreadPraiseCount = unreadNotifications.filter(({ kind }) => kind === "praise" || kind === "department_praise").length;
  const unreadFeedbackCount = unreadNotifications.filter(({ kind }) => kind === "feedback").length;
  const unreadReplies = unreadNotifications.filter(({ kind }) => kind === "feedback_reply");
  const unreadMentions = unreadNotifications.filter(({ kind }) => kind === "mention");
  const pendingPolls = pollsResult.data.filter((poll) => !poll.poll_votes.some(({ user_id }) => user_id === viewerId));
  const pendingAnnouncements = announcementsResult.data.filter(
    (announcement) => !announcement.announcement_reads.some(({ user_id }) => user_id === viewerId),
  );

  if (unreadPraiseCount > 0) {
    items.push({
      key: "praise",
      kind: "praise",
      label: `${pluralize(unreadPraiseCount, "elogio novo", "elogios novos")} para você`,
      href: `/people/${viewerId}`,
    });
  }

  if (unreadFeedbackCount > 0) {
    items.push({
      key: "feedback",
      kind: "feedback",
      label: pluralize(unreadFeedbackCount, "feedback novo", "feedbacks novos"),
      href: "/feedback",
    });
  }

  if (unreadReplies.length > 0) {
    // Replies to feedback the viewer wrote live under "Enviados"; the shortcut follows the newest one.
    const isNewestReplyOnReceivedFeedback = unreadReplies[0].feedback?.recipient_id === viewerId;
    items.push({
      key: "feedback_reply",
      kind: "feedback_reply",
      label: pluralize(unreadReplies.length, "resposta nova em feedback", "respostas novas em feedbacks"),
      href: isNewestReplyOnReceivedFeedback ? "/feedback" : "/feedback?box=sent",
    });
  }

  if (unreadMentions.length > 0) {
    items.push({
      key: "mention",
      kind: "mention",
      label: pluralize(unreadMentions.length, "menção a você", "menções a você"),
      href: unreadMentions[0].post_id ? `/posts/${unreadMentions[0].post_id}` : "/",
    });
  }

  if (pendingPolls.length > 0) {
    items.push({
      key: "poll",
      kind: "poll",
      label: `${pluralize(pendingPolls.length, "enquete esperando", "enquetes esperando")} seu voto`,
      href: `/posts/${pendingPolls[0].id}`,
    });
  }

  if (pendingAnnouncements.length > 0) {
    items.push({
      key: "announcement",
      kind: "announcement",
      label: `${pluralize(pendingAnnouncements.length, "comunicado", "comunicados")} para confirmar`,
      href: `/posts/${pendingAnnouncements[0].id}`,
    });
  }

  for (const celebration of celebrations.filter(({ isToday }) => isToday)) {
    const isViewer = celebration.profileId === viewerId;
    const firstName = celebration.fullName.split(" ")[0];
    items.push({
      key: `${celebration.kind}-${celebration.profileId}`,
      kind: celebration.kind,
      label:
        celebration.kind === "birthday"
          ? isViewer
            ? "Hoje é o seu aniversário!"
            : `Aniversário de ${firstName}`
          : isViewer
            ? `Você completa ${pluralize(celebration.yearsCompleted ?? 0, "ano", "anos")} de Uchôa`
            : `${firstName} completa ${pluralize(celebration.yearsCompleted ?? 0, "ano", "anos")} de Uchôa`,
      href: `/people/${celebration.profileId}`,
    });
  }

  return items;
});
