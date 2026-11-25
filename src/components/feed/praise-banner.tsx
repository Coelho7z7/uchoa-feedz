import { BrandStripeMark } from "@/components/brand-stripes";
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
    <div className="relative overflow-hidden rounded-xl bg-linear-to-br from-[#2764af] to-[#173f75] p-4 text-white sm:p-5">
      <BrandStripeMark className="absolute -right-4 -bottom-1 w-40 opacity-20 brightness-200" />
      <div className="relative flex items-center gap-4">
        <UserAvatar
          fullName={praise.recipient.full_name}
          avatarUrl={praise.recipient.avatar_url}
          className="size-14 ring-2 ring-white/40"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-white/70">Elogio para</p>
          <p className="truncate text-xl font-semibold tracking-tight font-stretch-[110%]">{praise.recipient.full_name}</p>
          {praise.recipient.job_title && <p className="truncate text-sm text-white/70">{praise.recipient.job_title}</p>}
        </div>
      </div>
      <p className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
        <ValueIcon className="size-4" />
        {getPraiseValueLabel(praise.value)}
      </p>
    </div>
  );
}
