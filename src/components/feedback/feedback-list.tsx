import Link from "next/link";
import { DepartmentBadge } from "@/components/department-badge";
import { FEEDBACK_KIND_STYLES } from "@/components/feedback/feedback-kind-styles";
import { FeedbackReplyForm } from "@/components/feedback/feedback-reply-form";
import { RelativeTime } from "@/components/relative-time";
import { UserAvatar } from "@/components/user-avatar";
import { getFeedbackKindLabel } from "@/lib/feedback";
import type { Feedback, FeedbackBox, FeedbackReply } from "@/lib/feedback-inbox";
import { cn } from "@/lib/utils";

type FeedbackListProps = {
  feedbacks: Feedback[];
  box: FeedbackBox;
};

export function FeedbackList({ feedbacks, box }: FeedbackListProps) {
  if (feedbacks.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="font-semibold">
          {box === "received" ? "Você ainda não recebeu feedbacks" : "Você ainda não enviou feedbacks"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {box === "received"
            ? "Quando um colega te mandar um feedback, ele aparece aqui. Só você vê."
            : "Use o botão Novo feedback para reconhecer alguém ou sugerir uma melhoria."}
        </p>
      </div>
    );
  }

  return (
    <ul>
      {feedbacks.map((feedback) => (
        <FeedbackItem key={feedback.id} feedback={feedback} box={box} />
      ))}
    </ul>
  );
}

function FeedbackItem({ feedback, box }: { feedback: Feedback; box: FeedbackBox }) {
  const { icon: KindIcon, chipClassName } = FEEDBACK_KIND_STYLES[feedback.kind];

  return (
    <li className="flex gap-3 border-b px-4 pt-3 pb-2">
      <Link href={`/people/${feedback.person.id}`} prefetch={false} tabIndex={-1} aria-hidden className="shrink-0">
        <UserAvatar fullName={feedback.person.full_name} avatarUrl={feedback.person.avatar_url} size="lg" />
      </Link>
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="flex min-w-0 items-center gap-1.5 font-semibold">
            {box === "sent" && <span className="shrink-0 font-normal text-muted-foreground">Para</span>}
            <Link
              href={`/people/${feedback.person.id}`}
              prefetch={false}
              className="truncate underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {feedback.person.full_name}
            </Link>
            <DepartmentBadge department={feedback.person.department} isLinked />
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <RelativeTime isoDate={feedback.createdAt} />
            <span
              className={cn(
                "inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium",
                chipClassName,
              )}
            >
              <KindIcon className="size-3.5" />
              {getFeedbackKindLabel(feedback.kind)}
            </span>
          </p>
        </div>
        <p className="text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap">{feedback.body}</p>
        {feedback.replies.length > 0 && (
          <ul aria-label="Respostas" className="space-y-3 border-t pt-4">
            {feedback.replies.map((reply) => (
              <FeedbackReplyItem key={reply.id} reply={reply} />
            ))}
          </ul>
        )}
        <FeedbackReplyForm feedbackId={feedback.id} />
      </div>
    </li>
  );
}

function FeedbackReplyItem({ reply }: { reply: FeedbackReply }) {
  return (
    <li className="flex gap-2.5">
      <UserAvatar fullName={reply.author.full_name} avatarUrl={reply.author.avatar_url} size="sm" className="mt-1" />
      <div className="min-w-0 flex-1 rounded-2xl bg-canvas px-3.5 py-2">
        <p className="flex items-baseline gap-2 text-sm">
          <span className="truncate font-semibold">{reply.author.full_name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            <RelativeTime isoDate={reply.createdAt} />
          </span>
        </p>
        <p className="text-sm break-words whitespace-pre-wrap">{reply.body}</p>
      </div>
    </li>
  );
}
