import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";

type ColleagueSuggestionsCardProps = {
  titleId: string;
  title: string;
  icon: LucideIcon;
  colleagues: FeedAuthor[];
  actionLabel: string;
  getActionHref: (colleague: FeedAuthor) => string;
};

export function ColleagueSuggestionsCard({
  titleId,
  title,
  icon: TitleIcon,
  colleagues,
  actionLabel,
  getActionHref,
}: ColleagueSuggestionsCardProps) {
  if (colleagues.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={titleId} className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5">
      <h2 id={titleId} className="flex items-center gap-2 font-semibold">
        <TitleIcon className="size-4 text-primary" />
        {title}
      </h2>
      <ul className="mt-3 space-y-1">
        {colleagues.map((colleague) => (
          <li key={colleague.id} className="flex items-center gap-2">
            <Link
              href={`/people/${colleague.id}`}
              prefetch={false}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <UserAvatar fullName={colleague.full_name} avatarUrl={colleague.avatar_url} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{colleague.full_name}</p>
                {colleague.job_title && <p className="truncate text-xs text-muted-foreground">{colleague.job_title}</p>}
              </div>
            </Link>
            <Link
              href={getActionHref(colleague)}
              prefetch={false}
              aria-label={`${actionLabel}: ${colleague.full_name}`}
              className="flex h-8 shrink-0 items-center rounded-full px-3 text-sm font-semibold text-primary ring-1 ring-primary/30 transition-colors duration-150 outline-none hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-11"
            >
              {actionLabel}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
