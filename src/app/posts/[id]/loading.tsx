import { AppShell } from "@/components/app-shell";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";

export default function PostLoading() {
  return (
    <AppShell activeHref="/" title="Publicação" backHref="/">
      <main className="flex-1">
        <FeedSkeleton />
      </main>
    </AppShell>
  );
}
