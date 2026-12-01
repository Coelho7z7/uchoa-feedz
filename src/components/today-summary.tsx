import {
  AtSign,
  Award,
  BriefcaseBusiness,
  Cake,
  ListChecks,
  Megaphone,
  MessageSquareHeart,
  MessageSquareReply,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { TodayItem, TodayItemKind } from "@/lib/today-summary";
import { cn } from "@/lib/utils";

const TODAY_ITEM_STYLES: Record<TodayItemKind, { icon: LucideIcon; iconClassName: string }> = {
  praise: { icon: Award, iconClassName: "bg-primary/10 text-primary" },
  feedback: { icon: MessageSquareHeart, iconClassName: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300" },
  feedback_reply: { icon: MessageSquareReply, iconClassName: "bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300" },
  mention: { icon: AtSign, iconClassName: "bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300" },
  poll: { icon: ListChecks, iconClassName: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300" },
  announcement: { icon: Megaphone, iconClassName: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300" },
  birthday: { icon: Cake, iconClassName: "bg-pink-100 text-pink-700 dark:bg-pink-400/15 dark:text-pink-300" },
  work_anniversary: { icon: BriefcaseBusiness, iconClassName: "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300" },
};

type TodaySummaryProps = {
  items: TodayItem[];
  className?: string;
};

export function TodaySummary({ items, className }: TodaySummaryProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Para hoje" className={cn("flex gap-2 overflow-x-auto [scrollbar-width:none]", className)}>
      {items.map((item, itemIndex) => {
        const { icon: ItemIcon, iconClassName } = TODAY_ITEM_STYLES[item.kind];
        return (
          <li
            key={item.key}
            className="shrink-0 animate-in fade-in-0 fill-mode-both duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-bottom-1"
            style={{ animationDelay: `${itemIndex * 50}ms` }}
          >
            <Link
              href={item.href}
              className="flex h-10 items-center gap-2 rounded-full bg-background py-1 pr-4 pl-1 text-sm font-medium shadow-xs ring-1 ring-foreground/5 transition-shadow duration-150 outline-none hover:ring-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className={cn("flex size-8 items-center justify-center rounded-full", iconClassName)}>
                <ItemIcon aria-hidden className="size-4" />
              </span>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
