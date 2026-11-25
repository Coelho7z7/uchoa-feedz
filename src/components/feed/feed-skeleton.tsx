export function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="h-44 animate-pulse rounded-2xl bg-background/70" />
      ))}
    </div>
  );
}
