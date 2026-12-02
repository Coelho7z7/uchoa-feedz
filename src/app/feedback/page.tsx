import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { FeedbackList } from "@/components/feedback/feedback-list";
import { LinkTabs } from "@/components/link-tabs";
import { getCurrentUserId } from "@/lib/auth";
import { getColleagues } from "@/lib/feed";
import { getFeedbacks, type FeedbackBox } from "@/lib/feedback-inbox";

type FeedbackSearchParams = PageProps<"/feedback">["searchParams"];

export default function FeedbackPage({ searchParams }: PageProps<"/feedback">) {
  return (
    <AppShell activeHref="/feedback">
      <main className="flex-1">
        <Suspense fallback={<div className="h-16 border-b pointer-coarse:h-19" />}>
          <FeedbackBoxTabs searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<div className="h-14 border-b pointer-coarse:h-16" />}>
          <FeedbackFormWithColleagues searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<FeedSkeleton />}>
          <FeedbackInbox searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function getActiveBox(searchParams: FeedbackSearchParams): Promise<FeedbackBox> {
  const { box } = await searchParams;
  return box === "sent" ? "sent" : "received";
}

async function FeedbackBoxTabs({ searchParams }: { searchParams: FeedbackSearchParams }) {
  const activeBox = await getActiveBox(searchParams);

  return (
    <div className="border-b px-4 py-3">
      <LinkTabs
        label="Caixa de feedbacks"
        tabs={[
          { href: "/feedback", label: "Recebidos", isActive: activeBox === "received" },
          { href: "/feedback?box=sent", label: "Enviados", isActive: activeBox === "sent" },
        ]}
      />
    </div>
  );
}

async function FeedbackFormWithColleagues({ searchParams }: { searchParams: FeedbackSearchParams }) {
  const { to } = await searchParams;
  const colleagues = await getColleagues(await getCurrentUserId());
  const initialRecipient = colleagues.find((colleague) => colleague.id === to) ?? null;

  return <FeedbackForm key={initialRecipient?.id ?? "anyone"} colleagues={colleagues} initialRecipient={initialRecipient} />;
}

async function FeedbackInbox({ searchParams }: { searchParams: FeedbackSearchParams }) {
  const activeBox = await getActiveBox(searchParams);
  const feedbacks = await getFeedbacks(await getCurrentUserId(), activeBox);

  return <FeedbackList feedbacks={feedbacks} box={activeBox} />;
}
