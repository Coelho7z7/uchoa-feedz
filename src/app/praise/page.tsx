import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { CurrentUserComposer } from "@/components/feed/current-user-composer";
import { FeedLiveUpdates } from "@/components/feed/feed-live-updates";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { PostCard } from "@/components/feed/post-card";
import { PraiseRankingCard } from "@/components/praise/praise-ranking-card";
import { PraiseValueFilter } from "@/components/praise/praise-value-filter";
import { getCurrentProfile } from "@/lib/auth";
import { getFeedPosts } from "@/lib/feed";
import { getPraiseValueLabel, isPraiseValue } from "@/lib/praise";
import { getMonthlyPraiseRanking } from "@/lib/praise-ranking";

export default function PraisePage({ searchParams }: PageProps<"/praise">) {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <AppHeader activeHref="/praise" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">Elogios</h1>
        <p className="mt-1 text-muted-foreground">Reconheça um colega e veja quem tem feito a diferença na Uchôa.</p>

        <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
          <div className="min-w-0 space-y-4">
            <FeedLiveUpdates />
            <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-background/70" />}>
              <CurrentUserComposer modes={["praise"]} />
            </Suspense>
            <Suspense fallback={<FeedSkeleton />}>
              <PraiseFeed searchParams={searchParams} />
            </Suspense>
          </div>
          <aside className="order-first lg:sticky lg:top-22 lg:order-none">
            <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-background/70" />}>
              <MonthlyPraiseRanking />
            </Suspense>
          </aside>
        </div>
      </main>
    </div>
  );
}

async function MonthlyPraiseRanking() {
  const ranking = await getMonthlyPraiseRanking();
  return <PraiseRankingCard ranking={ranking} />;
}

async function PraiseFeed({ searchParams }: Pick<PageProps<"/praise">, "searchParams">) {
  const { value } = await searchParams;
  const activeValue = typeof value === "string" && isPraiseValue(value) ? value : null;
  const profile = await getCurrentProfile();
  const posts = await getFeedPosts(profile.id, { kind: "praise", praiseValue: activeValue ?? undefined });

  return (
    <>
      <div className="space-y-3 pt-4">
        <h2 className="text-lg font-semibold tracking-tight">Últimos elogios</h2>
        <PraiseValueFilter activeValue={activeValue} />
      </div>
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/10 px-6 py-14 text-center">
          <p className="font-semibold">
            {activeValue ? `Nenhum elogio de ${getPraiseValueLabel(activeValue)} ainda` : "Nenhum elogio ainda"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Use o campo acima para reconhecer o trabalho de um colega.</p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} viewerIsAdmin={profile.role === "admin"} />)
      )}
    </>
  );
}
