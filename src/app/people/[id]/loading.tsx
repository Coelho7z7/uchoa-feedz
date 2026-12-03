import { AppShell } from "@/components/app-shell";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";

export default function PersonLoading() {
  return (
    <AppShell activeHref="/people" title="Perfil" backHref="/people">
      <main aria-hidden className="flex-1">
        <div className="animate-pulse border-b pb-4">
          <div className="h-32 bg-muted" />
          <div className="-mt-12 ml-4 size-24 rounded-full bg-muted ring-4 ring-background" />
          <div className="mt-3 space-y-2 px-4">
            <div className="h-6 w-48 rounded bg-muted" />
            <div className="h-4 w-32 rounded bg-muted" />
          </div>
        </div>
        <FeedSkeleton />
      </main>
    </AppShell>
  );
}
