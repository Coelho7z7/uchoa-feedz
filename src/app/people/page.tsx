import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { PeopleDirectory } from "@/components/people/people-directory";
import { getCurrentProfile } from "@/lib/auth";
import { getPeople } from "@/lib/people";

export default function PeoplePage() {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <AppHeader activeHref="/people" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">Pessoas</h1>
        <p className="mt-1 text-muted-foreground">Encontre colegas e veja os elogios de cada pessoa.</p>
        <div className="mt-6">
          <Suspense fallback={<PeopleSkeleton />}>
            <People />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function People() {
  const [profile, people] = await Promise.all([getCurrentProfile(), getPeople()]);
  return <PeopleDirectory people={people} currentUserId={profile.id} />;
}

function PeopleSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-11 animate-pulse rounded-lg bg-background/70 sm:w-80" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, skeletonIndex) => (
          <div key={skeletonIndex} className="h-[4.5rem] animate-pulse rounded-2xl bg-background/70" />
        ))}
      </div>
    </div>
  );
}
