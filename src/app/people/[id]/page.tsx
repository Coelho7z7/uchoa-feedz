import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { PostCard } from "@/components/feed/post-card";
import { PostGroup } from "@/components/feed/post-group";
import { BadgeCollection } from "@/components/people/badge-collection";
import { PersonCard } from "@/components/people/person-card";
import { getCurrentProfile } from "@/lib/auth";
import { getPersonBadges } from "@/lib/badges";
import { getFeedPosts } from "@/lib/feed";
import { getPersonProfile, getReceivedPraiseCounts } from "@/lib/people";
import { isUuid } from "@/lib/uuid";

export default function PersonPage({ params }: PageProps<"/people/[id]">) {
  return (
    <AppShell activeHref="/people" title="Perfil" layout="wide">
      <main className="flex-1 p-4">
        <Suspense fallback={<PersonProfileSkeleton />}>
          {params.then(({ id }) => (
            <PersonProfileContent personId={id} />
          ))}
        </Suspense>
      </main>
    </AppShell>
  );
}

async function PersonProfileContent({ personId }: { personId: string }) {
  if (!isUuid(personId)) {
    notFound();
  }

  const viewer = await getCurrentProfile();
  const [personProfile, praiseCounts, receivedPraise] = await Promise.all([
    getPersonProfile(personId),
    getReceivedPraiseCounts(personId),
    getFeedPosts(viewer.id, { kind: "praise", praisedUserIds: [personId] }),
  ]);

  if (!personProfile) {
    notFound();
  }

  const badges = await getPersonBadges(personProfile.id, personProfile.hireDate, praiseCounts);
  const isViewer = personProfile.id === viewer.id;
  const firstName = personProfile.full_name.split(" ")[0];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
      <div className="lg:sticky lg:top-18">
        <PersonCard personProfile={personProfile} praiseCounts={praiseCounts} isViewer={isViewer} />
      </div>
      <div className="min-w-0 space-y-6">
        <BadgeCollection
          title="Insígnias"
          badges={badges}
          emptyMessage={
            isViewer
              ? "Você ainda não tem insígnias. Elogie colegas e participe do mural para conquistar as primeiras."
              : `${firstName} ainda não conquistou insígnias.`
          }
        />
        <section aria-labelledby="received-praise-title" className="space-y-4">
          <h2 id="received-praise-title" className="text-lg font-semibold tracking-tight">
            Elogios recebidos
          </h2>
          {receivedPraise.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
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
            <PostGroup>
              {receivedPraise.map((post) => (
                <PostCard key={post.id} post={post} viewerIsAdmin={viewer.role === "admin"} />
              ))}
            </PostGroup>
          )}
        </section>
      </div>
    </div>
  );
}

function PersonProfileSkeleton() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
      <div className="h-96 animate-pulse rounded-2xl bg-muted" />
      <div className="space-y-4">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
