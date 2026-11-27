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
      <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
        <p className="font-semibold">
          {box === "received" ? "Você ainda não recebeu feedbacks" : "Você ainda não enviou feedbacks"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {box === "received"
            ? "Quando um colega te mandar um feedback, ele aparece aqui. Só você vê."
            : "Reconheça alguém ou sugira uma melhoria pelo formulário ao lado."}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {feedbacks.map((feedback) => (
        <FeedbackItem key={feedback.id} feedback={feedback} box={box} />
      ))}
    </ul>
  );
}

function FeedbackItem({ feedback, box }: { feedback: Feedback; box: FeedbackBox }) {
  const { icon: KindIcon, chipClassName } = FEEDBACK_KIND_STYLES[feedback.kind];

  return (
    <li className="space-y-3 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5">
      <div className="flex items-start gap-3">
        <Link href={`/people/${feedback.person.id}`} tabIndex={-1} aria-hidden className="shrink-0">
          <UserAvatar fullName={feedback.person.full_name} avatarUrl={feedback.person.avatar_url} size="lg" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1.5 font-semibold">
            {box === "sent" && <span className="shrink-0 font-normal text-muted-foreground">Para</span>}
            <Link
              href={`/people/${feedback.person.id}`}
              className="truncate underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {feedback.person.full_name}
            </Link>
            <DepartmentBadge department={feedback.person.department} isLinked />
          </p>
          <p className="truncate text-sm text-muted-foreground">
            <RelativeTime isoDate={feedback.createdAt} />
          </p>
        </div>
        <span
          className={cn(
            "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
            chipClassName,
          )}
        >
          <KindIcon className="size-3.5" />
          {getFeedbackKindLabel(feedback.kind)}
        </span>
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
