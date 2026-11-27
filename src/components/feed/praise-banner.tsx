import Link from "next/link";
import { DepartmentBadge } from "@/components/department-badge";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedPraise } from "@/lib/feed";
import { getPraiseValueLabel } from "@/lib/praise";

type PraiseBannerProps = {
  praise: FeedPraise;
};

export function PraiseBanner({ praise }: PraiseBannerProps) {
  const ValueIcon = PRAISE_VALUE_ICONS[praise.value];

  return (
    <div className="rounded-xl bg-linear-to-br from-[#2764af] to-[#173f75] p-4 text-white sm:p-5">
      <div className="flex items-center gap-4">
        <UserAvatar
          fullName={praise.recipient.full_name}
          avatarUrl={praise.recipient.avatar_url}
          className="size-14 ring-2 ring-white/40 [&_[data-slot=avatar-fallback]]:bg-white [&_[data-slot=avatar-fallback]]:text-lg [&_[data-slot=avatar-fallback]]:text-[#2764af]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-white/70">Elogio para</p>
          <p className="flex min-w-0 items-center gap-2 text-xl font-semibold tracking-tight font-stretch-[110%]">
            <Link
              href={`/people/${praise.recipient.id}`}
              className="truncate underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {praise.recipient.full_name}
            </Link>
            <DepartmentBadge department={praise.recipient.department} isLinked className="font-stretch-normal tracking-normal" />
          </p>
          {praise.recipient.job_title && <p className="truncate text-sm text-white/70">{praise.recipient.job_title}</p>}
        </div>
      </div>
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
        <ValueIcon className="size-4" />
        {getPraiseValueLabel(praise.value)}
      </p>
    </div>
  );
}
