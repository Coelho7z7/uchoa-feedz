import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { FeedbackList } from "@/components/feedback/feedback-list";
import { LinkTabs } from "@/components/link-tabs";
import { getCurrentProfile } from "@/lib/auth";
import { getColleagues } from "@/lib/feed";
import { getFeedbacks, type FeedbackBox } from "@/lib/feedback-inbox";

type FeedbackSearchParams = PageProps<"/feedback">["searchParams"];

export default function FeedbackPage({ searchParams }: PageProps<"/feedback">) {
  return (
    <AppShell activeHref="/feedback" layout="wide">
      <main className="flex-1 p-4">
        <p className="mb-4 text-sm text-muted-foreground">Mensagens privadas entre você e um colega. Ninguém mais vê, nem o RH.</p>
        <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
          <div className="lg:sticky lg:top-18">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
              <FeedbackFormWithColleagues searchParams={searchParams} />
            </Suspense>
          </div>
          <div className="min-w-0 space-y-4">
            <Suspense fallback={<FeedSkeleton />}>
              <FeedbackInbox searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

async function FeedbackFormWithColleagues({ searchParams }: { searchParams: FeedbackSearchParams }) {
  const { to } = await searchParams;
  const viewer = await getCurrentProfile();
  const colleagues = await getColleagues(viewer.id);
  const initialRecipient = colleagues.find((colleague) => colleague.id === to) ?? null;

  return <FeedbackForm key={initialRecipient?.id ?? "anyone"} colleagues={colleagues} initialRecipient={initialRecipient} />;
}

async function FeedbackInbox({ searchParams }: { searchParams: FeedbackSearchParams }) {
  const { box } = await searchParams;
  const activeBox: FeedbackBox = box === "sent" ? "sent" : "received";
  const viewer = await getCurrentProfile();
  const feedbacks = await getFeedbacks(viewer.id, activeBox);

  return (
    <>
      <LinkTabs
        label="Caixa de feedbacks"
        tabs={[
          { href: "/feedback", label: "Recebidos", isActive: activeBox === "received" },
          { href: "/feedback?box=sent", label: "Enviados", isActive: activeBox === "sent" },
        ]}
      />
      <FeedbackList feedbacks={feedbacks} box={activeBox} />
    </>
  );
}
