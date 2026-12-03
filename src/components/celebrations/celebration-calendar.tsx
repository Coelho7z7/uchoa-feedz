import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { CelebrationListItem } from "@/components/celebrations/celebration-list-item";
import { buttonVariants } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { Celebration, CelebrationCalendar } from "@/lib/celebrations";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MAXIMUM_AVATARS_PER_DAY = 2;
const MAXIMUM_DOTS_PER_DAY = 3;

const monthTitleFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const monthNameFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" });

function getMonthStart({ year, month }: CelebrationCalendar) {
  return new Date(Date.UTC(year, month - 1, 1));
}

function getShiftedMonthHref({ year, month }: CelebrationCalendar, monthOffset: number) {
  const shiftedMonth = new Date(Date.UTC(year, month - 1 + monthOffset, 1));
  return `/celebrations?month=${shiftedMonth.toISOString().slice(0, 7)}`;
}

type CelebrationCalendarProps = {
  calendar: CelebrationCalendar;
};

export function CelebrationCalendarGrid({ calendar }: CelebrationCalendarProps) {
  const { year, month, today, celebrations } = calendar;
  const monthStart = getMonthStart(calendar);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leadingBlankDays = monthStart.getUTCDay();
  const isCurrentMonth = today.startsWith(monthStart.toISOString().slice(0, 7));

  const celebrationsByDay = new Map<number, Celebration[]>();
  for (const celebration of celebrations) {
    const day = Number(celebration.date.slice(8));
    celebrationsByDay.set(day, [...(celebrationsByDay.get(day) ?? []), celebration]);
  }

  return (
    <section aria-labelledby="calendar-title" className="border-b px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="calendar-title" className="text-lg font-bold tracking-tight first-letter:uppercase">
          {monthTitleFormatter.format(monthStart)}
        </h2>
        <div className="flex items-center gap-1">
          {!isCurrentMonth && (
            <Link href="/celebrations" className={cn(buttonVariants({ variant: "outline" }), "mr-1")}>
              Hoje
            </Link>
          )}
          <Link
            href={getShiftedMonthHref(calendar, -1)}
            aria-label="Mês anterior"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "pointer-coarse:size-11")}
          >
            <ChevronLeft />
          </Link>
          <Link
            href={getShiftedMonthHref(calendar, 1)}
            aria-label="Próximo mês"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "pointer-coarse:size-11")}
          >
            <ChevronRight />
          </Link>
        </div>
      </div>

      {/* The month list below the calendar carries the same information for screen readers. */}
      <div aria-hidden className="mt-2 grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((weekdayLabel) => (
          <span key={weekdayLabel} className="pb-1 text-center text-xs text-muted-foreground">
            {weekdayLabel}
          </span>
        ))}
        {Array.from({ length: leadingBlankDays }, (_, blankIndex) => (
          <span key={`blank-${blankIndex}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, dayIndex) => {
          const day = dayIndex + 1;
          const dayCelebrations = celebrationsByDay.get(day) ?? [];
          const hasCelebrations = dayCelebrations.length > 0;
          const isToday = isCurrentMonth && Number(today.slice(8)) === day;
          // When a day has more people than fit, the last slot shows how many are left instead of a face.
          const visibleAvatarCount =
            dayCelebrations.length > MAXIMUM_AVATARS_PER_DAY ? MAXIMUM_AVATARS_PER_DAY - 1 : dayCelebrations.length;
          const hiddenAvatarCount = dayCelebrations.length - visibleAvatarCount;

          return (
            <div
              key={day}
              className={cn(
                "flex min-h-11 flex-col items-center gap-1 rounded-lg p-1 sm:min-h-16",
                hasCelebrations && "bg-primary/6 dark:bg-primary/18",
              )}
            >
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                  isToday && "bg-primary font-semibold text-primary-foreground",
                  !isToday && (hasCelebrations ? "font-semibold" : "text-muted-foreground"),
                )}
              >
                {day}
              </span>
              {hasCelebrations && (
                <>
                  <span className="flex gap-0.5 sm:hidden">
                    {dayCelebrations.slice(0, MAXIMUM_DOTS_PER_DAY).map((celebration) => (
                      <span key={`${celebration.kind}-${celebration.profileId}`} className="size-1.5 rounded-full bg-primary" />
                    ))}
                  </span>
                  <span className="hidden items-center gap-0.5 sm:flex">
                    {dayCelebrations.slice(0, visibleAvatarCount).map((celebration) => (
                      <UserAvatar
                        key={`${celebration.kind}-${celebration.profileId}`}
                        fullName={celebration.fullName}
                        avatarUrl={celebration.avatarUrl}
                        size="sm"
                      />
                    ))}
                    {hiddenAvatarCount > 0 && (
                      <span className="flex size-6 items-center justify-center rounded-full bg-muted text-[0.65rem] font-semibold text-muted-foreground tabular-nums">
                        +{hiddenAvatarCount}
                      </span>
                    )}
                  </span>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

type MonthCelebrationListProps = CelebrationCalendarProps & {
  viewerId: string;
};

export function MonthCelebrationList({ calendar, viewerId }: MonthCelebrationListProps) {
  const monthName = monthNameFormatter.format(getMonthStart(calendar));
  const celebrationGroups = [
    { title: "Hoje", celebrations: calendar.celebrations.filter(({ date }) => date === calendar.today) },
    { title: "Próximos", celebrations: calendar.celebrations.filter(({ date }) => date > calendar.today) },
    { title: "Já passaram", celebrations: calendar.celebrations.filter(({ date }) => date < calendar.today) },
  ].filter((celebrationGroup) => celebrationGroup.celebrations.length > 0);

  return (
    <section aria-labelledby="month-celebrations-title">
      <h2 id="month-celebrations-title" className="border-b px-4 py-3 text-lg font-bold tracking-tight">
        Comemorações de {monthName}
      </h2>
      {calendar.celebrations.length === 0 ? (
        <p className="px-6 py-14 text-center text-sm text-muted-foreground">
          Nenhum aniversário ou tempo de casa em {monthName}.
        </p>
      ) : (
        celebrationGroups.map(({ title, celebrations }) => (
          <section key={title} aria-label={title}>
            <h3 className="border-b bg-canvas/60 px-4 py-2 text-sm font-semibold text-muted-foreground">{title}</h3>
            <ul>
              {celebrations.map((celebration) => (
                <CelebrationListItem
                  key={`${celebration.kind}-${celebration.profileId}`}
                  celebration={celebration}
                  canCongratulate={celebration.profileId !== viewerId}
                  variant="timeline"
                />
              ))}
            </ul>
          </section>
        ))
      )}
    </section>
  );
}
