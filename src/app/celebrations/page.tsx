import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { CelebrationCalendarGrid, MonthCelebrationList } from "@/components/celebrations/celebration-calendar";
import { getCelebrationCalendar } from "@/lib/celebrations";

export default function CelebrationsPage({ searchParams }: PageProps<"/celebrations">) {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <AppHeader activeHref="/celebrations" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight font-stretch-[115%] sm:text-3xl">Comemorações</h1>
        <p className="mt-1 text-muted-foreground">Aniversários e tempo de casa de toda a equipe, mês a mês.</p>
        <div className="mt-6">
          <Suspense fallback={<CalendarSkeleton />}>
            <CelebrationCalendarContent searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function CelebrationCalendarContent({ searchParams }: Pick<PageProps<"/celebrations">, "searchParams">) {
  const { month } = await searchParams;
  const calendar = await getCelebrationCalendar(typeof month === "string" ? month : undefined);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
      <CelebrationCalendarGrid calendar={calendar} />
      <MonthCelebrationList calendar={calendar} />
    </div>
  );
}

function CalendarSkeleton() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
      <div className="h-[34rem] animate-pulse rounded-2xl bg-background/70" />
      <div className="h-48 animate-pulse rounded-2xl bg-background/70" />
    </div>
  );
}
