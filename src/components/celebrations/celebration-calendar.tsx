import { ChevronLeft, ChevronRight, PartyPopper } from "lucide-react";
import Link from "next/link";
import { CelebrationListItem } from "@/components/celebrations/celebration-list-item";
import { buttonVariants } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { Celebration, CelebrationCalendar } from "@/lib/celebrations";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MAXIMUM_AVATARS_PER_DAY = 2;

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
    <section
      aria-labelledby="calendar-title"
      className="rounded-2xl bg-background p-3 shadow-xs ring-1 ring-border sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 px-1 sm:px-0">
        <h2 id="calendar-title" className="text-lg font-semibold tracking-tight first-letter:uppercase">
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

      {/* The month list next to the calendar carries the same information for screen readers. */}
      <div aria-hidden className="mt-4 grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((weekdayLabel) => (
          <span key={weekdayLabel} className="px-1.5 pb-1 text-xs text-muted-foreground sm:px-2">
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
          const hiddenAvatarCount = dayCelebrations.length - MAXIMUM_AVATARS_PER_DAY;

          return (
            <div
              key={day}
              className={cn(
                "flex min-h-14 flex-col items-start gap-1 rounded-lg p-1.5 sm:min-h-24 sm:p-2",
                hasCelebrations && "bg-primary/6",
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
                  <span className="mt-auto flex size-5 items-center justify-center rounded-full bg-primary text-[0.65rem] font-semibold text-primary-foreground sm:hidden">
                    {dayCelebrations.length}
                  </span>
                  <span className="mt-auto hidden items-center -space-x-1.5 sm:flex">
                    {dayCelebrations.slice(0, MAXIMUM_AVATARS_PER_DAY).map((celebration) => (
                      <UserAvatar
                        key={`${celebration.kind}-${celebration.profileId}`}
                        fullName={celebration.fullName}
                        avatarUrl={celebration.avatarUrl}
                        size="sm"
                        className="ring-2 ring-background"
                      />
                    ))}
                    {hiddenAvatarCount > 0 && (
                      <span className="pl-2.5 text-xs text-muted-foreground">+{hiddenAvatarCount}</span>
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

export function MonthCelebrationList({ calendar }: CelebrationCalendarProps) {
  const monthName = monthNameFormatter.format(getMonthStart(calendar));

  return (
    <section
      aria-labelledby="month-celebrations-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5"
    >
      <h2 id="month-celebrations-title" className="flex items-center gap-2 font-semibold">
        <PartyPopper className="size-4 text-primary" />
        Comemorações de {monthName}
      </h2>
      {calendar.celebrations.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nenhum aniversário ou tempo de casa em {monthName}.</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {calendar.celebrations.map((celebration) => (
            <CelebrationListItem key={`${celebration.kind}-${celebration.profileId}`} celebration={celebration} />
          ))}
        </ul>
      )}
    </section>
  );
}
