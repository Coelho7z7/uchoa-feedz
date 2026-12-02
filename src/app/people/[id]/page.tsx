import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { PostCard } from "@/components/feed/post-card";
import { getProfileNavigationItem } from "@/components/navigation-items";
import { BadgeCollection } from "@/components/people/badge-collection";
import { PersonCard } from "@/components/people/person-card";
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { getPersonBadges } from "@/lib/badges";
import { getFeedPosts } from "@/lib/feed";
import { getPersonProfile, getReceivedPraiseCounts } from "@/lib/people";
import { isUuid } from "@/lib/uuid";

export default async function PersonPage({ params }: PageProps<"/people/[id]">) {
  const [{ id: personId }, viewerId] = await Promise.all([params, getCurrentUserId()]);
  const activeHref = personId === viewerId ? getProfileNavigationItem(viewerId).href : "/people";

  return (
    <AppShell activeHref={activeHref} title="Perfil">
      <main className="flex-1">
        <Suspense fallback={<PersonProfileSkeleton />}>
          <PersonProfileContent personId={personId} />
        </Suspense>
      </main>
    </AppShell>
  );
}

async function PersonProfileContent({ personId }: { personId: string }) {
  if (!isUuid(personId)) {
    notFound();
  }

  const viewerId = await getCurrentUserId();
  const [viewer, personProfile, praiseCounts, receivedPraise] = await Promise.all([
    getCurrentProfile(),
    getPersonProfile(personId),
    getReceivedPraiseCounts(personId),
    getFeedPosts(viewerId, { kind: "praise", praisedUserIds: [personId] }),
  ]);

  if (!personProfile) {
    notFound();
  }

  const badges = await getPersonBadges(personProfile.id, personProfile.hireDate, praiseCounts);
  const isViewer = personProfile.id === viewerId;
  const firstName = personProfile.full_name.split(" ")[0];

  return (
    <>
      <PersonCard personProfile={personProfile} praiseCounts={praiseCounts} isViewer={isViewer} />
      <div className="border-b p-4">
        <BadgeCollection
          title="Insígnias"
          badges={badges}
          emptyMessage={
            isViewer
              ? "Você ainda não tem insígnias. Elogie colegas e participe do mural para conquistar as primeiras."
              : `${firstName} ainda não conquistou insígnias.`
          }
        />
      </div>
      <section aria-labelledby="received-praise-title">
        <h2 id="received-praise-title" className="border-b px-4 py-3 text-lg font-bold tracking-tight">
          Elogios recebidos
        </h2>
        {receivedPraise.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-semibold">
              {isViewer ? "Você ainda não recebeu elogios" : `${firstName} ainda não recebeu elogios`}
            </p>
            {!isViewer && (
              <Link
                href="/"
                className="mt-1 inline-block text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
              >
                Que tal ser a primeira pessoa a elogiar?
              </Link>
            )}
          </div>
        ) : (
          receivedPraise.map((post) => <PostCard key={post.id} post={post} viewerIsAdmin={viewer.role === "admin"} />)
        )}
      </section>
    </>
  );
}

function PersonProfileSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-32 bg-muted sm:h-48" />
      <div className="space-y-3 p-4">
        <div className="-mt-16 size-24 rounded-full bg-muted ring-4 ring-background" />
        <div className="h-6 w-48 rounded-lg bg-muted" />
        <div className="h-4 w-32 rounded-lg bg-muted" />
      </div>
    </div>
  );
}
