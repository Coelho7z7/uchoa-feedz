export function FeedSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      {Array.from({ length: 3 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="flex gap-3 border-b px-4 py-3">
          <div className="size-10 shrink-0 rounded-full bg-muted" />
          <div className="flex-1 space-y-2.5 pt-1">
            <div className="h-4 w-40 rounded bg-muted" />
            <div className="h-3.5 w-24 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-4/5 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
