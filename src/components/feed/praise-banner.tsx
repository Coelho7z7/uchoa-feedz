import Link from "next/link";
import { DEPARTMENT_STYLES, DepartmentBadge } from "@/components/department-badge";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { UserAvatar } from "@/components/user-avatar";
import { getDepartmentHref, getDepartmentLabel, type Department } from "@/lib/departments";
import type { FeedAuthor, FeedPraise } from "@/lib/feed";
import { getPraiseValueLabel } from "@/lib/praise";
import { cn } from "@/lib/utils";

const TARGET_NAME_CLASS_NAME = "truncate underline-offset-4 outline-none hover:underline focus-visible:underline";

type PraiseBannerProps = {
  praise: FeedPraise;
};

export function PraiseBanner({ praise }: PraiseBannerProps) {
  const ValueIcon = PRAISE_VALUE_ICONS[praise.value];

  return (
    <div className="rounded-xl bg-linear-to-br from-[#2764af] to-[#173f75] p-4 text-white sm:p-5">
      {praise.recipient ? (
        <PersonTarget recipient={praise.recipient} />
      ) : (
        <DepartmentTarget department={praise.department} />
      )}
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
        <ValueIcon className="size-4" />
        {getPraiseValueLabel(praise.value)}
      </p>
    </div>
  );
}

function PersonTarget({ recipient }: { recipient: FeedAuthor }) {
  return (
    <div className="flex items-center gap-4">
      <UserAvatar
        fullName={recipient.full_name}
        avatarUrl={recipient.avatar_url}
        className="size-14 ring-2 ring-white/40 [&_[data-slot=avatar-fallback]]:bg-white [&_[data-slot=avatar-fallback]]:text-lg [&_[data-slot=avatar-fallback]]:text-[#2764af]"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-white/70">Elogio para</p>
        <p className="flex min-w-0 items-center gap-2 text-xl font-semibold tracking-tight font-stretch-[110%]">
          <Link href={`/people/${recipient.id}`} className={TARGET_NAME_CLASS_NAME}>
            {recipient.full_name}
          </Link>
          <DepartmentBadge department={recipient.department} isLinked className="font-stretch-normal tracking-normal" />
        </p>
        {recipient.job_title && <p className="truncate text-sm text-white/70">{recipient.job_title}</p>}
      </div>
    </div>
  );
}

function DepartmentTarget({ department }: { department: Department }) {
  const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[department];

  return (
    <div className="flex items-center gap-4">
      <span
        className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl ring-2 ring-white/40", badgeClassName)}
      >
        <DepartmentIcon aria-hidden className="size-7" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-white/70">Elogio para o setor</p>
        <p className="flex min-w-0 text-xl font-semibold tracking-tight font-stretch-[110%]">
          <Link href={getDepartmentHref(department)} className={TARGET_NAME_CLASS_NAME}>
            {getDepartmentLabel(department)}
          </Link>
        </p>
        <p className="truncate text-sm text-white/70">Todo o time</p>
      </div>
    </div>
  );
}
