import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { PeopleDirectory } from "@/components/people/people-directory";
import { getCurrentProfile } from "@/lib/auth";
import { getPeople } from "@/lib/people";

export default function PeoplePage() {
  return (
    <AppShell activeHref="/people" layout="wide">
      <main className="flex-1 p-4">
        <div>
          <Suspense fallback={<PeopleSkeleton />}>
            <People />
          </Suspense>
        </div>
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
    <div className="space-y-4">
      <div className="h-11 animate-pulse rounded-lg bg-muted sm:w-80" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, skeletonIndex) => (
          <div key={skeletonIndex} className="h-[4.5rem] animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
