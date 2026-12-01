import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { PeopleDirectory } from "@/components/people/people-directory";
import { getCurrentProfile } from "@/lib/auth";
import { getPeople } from "@/lib/people";

export default function PeoplePage() {
  return (
    <AppShell activeHref="/people">
      <main className="flex-1">
        <Suspense fallback={<PeopleSkeleton />}>
          <People />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function People() {
  const [profile, people] = await Promise.all([getCurrentProfile(), getPeople()]);
  return <PeopleDirectory people={people} currentUserId={profile.id} />;
}

function PeopleSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b p-4">
        <div className="h-11 rounded-lg bg-muted" />
      </div>
      {Array.from({ length: 6 }, (_, skeletonIndex) => (
        <div key={skeletonIndex} className="flex items-center gap-3 border-b px-4 py-3">
          <div className="size-10 rounded-full bg-muted" />
          <div className="h-4 w-40 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
