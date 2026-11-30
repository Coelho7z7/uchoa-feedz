import { BriefcaseBusiness, Cake, Mail, MessageSquareHeart, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DEPARTMENT_STYLES, DepartmentBadge } from "@/components/department-badge";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { AvatarUploader } from "@/components/people/avatar-uploader";
import { buttonVariants } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { Birthday, PersonProfile } from "@/lib/people";
import { PRAISE_VALUES, type PraiseValue } from "@/lib/praise";
import { cn } from "@/lib/utils";

const hireDateFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const birthdayFormatter = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

function formatBirthday({ month, day }: Birthday) {
  // 2000 is a leap year, so 29 February birthdays format correctly too.
  return birthdayFormatter.format(new Date(Date.UTC(2000, month - 1, day)));
}

type PersonCardProps = {
  personProfile: PersonProfile;
  praiseCounts: Record<PraiseValue, number>;
  isViewer: boolean;
};

export function PersonCard({ personProfile, praiseCounts, isViewer }: PersonCardProps) {
  const totalPraiseCount = Object.values(praiseCounts).reduce((total, praiseCount) => total + praiseCount, 0);
  const receivedValues = PRAISE_VALUES.filter(({ value }) => praiseCounts[value] > 0);

  const departmentStyle = personProfile.department ? DEPARTMENT_STYLES[personProfile.department] : null;
  const DepartmentIcon = departmentStyle?.icon;

  return (
    <section className="overflow-hidden rounded-2xl bg-background shadow-xs ring-1 ring-foreground/5">
      <div
        aria-hidden
        className={cn(
          "relative h-24 bg-linear-to-br",
          departmentStyle?.bannerClassName ?? "from-[#2764af] to-[#01081a]",
        )}
      >
        {DepartmentIcon && (
          <DepartmentIcon className="absolute -right-4 -bottom-8 size-36 -rotate-12 text-white/20" strokeWidth={1.5} />
        )}
      </div>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="relative -mt-12 [&_[data-slot=avatar]]:ring-4 [&_[data-slot=avatar]]:ring-background">
          {isViewer ? (
            <AvatarUploader
              userId={personProfile.id}
              fullName={personProfile.full_name}
              avatarUrl={personProfile.avatar_url}
            />
          ) : (
            <UserAvatar
              fullName={personProfile.full_name}
              avatarUrl={personProfile.avatar_url}
              className="size-24 [&_[data-slot=avatar-fallback]]:text-3xl"
            />
          )}
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight break-words font-stretch-[110%]">{personProfile.full_name}</h1>
        <p className="text-muted-foreground">{personProfile.job_title ?? "Cargo não informado"}</p>
        <DepartmentBadge department={personProfile.department} withLabel isLinked className="mt-3" />

        <dl className="mt-5 space-y-3 text-sm">
          {personProfile.hireDate && (
            <PersonDetail icon={BriefcaseBusiness} label="Na Uchôa desde">
              {hireDateFormatter.format(new Date(`${personProfile.hireDate}T00:00:00Z`))}
            </PersonDetail>
          )}
          {personProfile.birthday && (
            <PersonDetail icon={Cake} label="Aniversário">
              {formatBirthday(personProfile.birthday)}
            </PersonDetail>
          )}
          <PersonDetail icon={Mail} label="E-mail">
            <a
              href={`mailto:${personProfile.email}`}
              className="break-all text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {personProfile.email}
            </a>
          </PersonDetail>
        </dl>

        {!isViewer && (
          <Link
            href={`/feedback?to=${personProfile.id}`}
            className={cn(buttonVariants({ variant: "outline" }), "mt-5 h-10 w-full rounded-xl")}
          >
            <MessageSquareHeart />
            Enviar feedback privado
          </Link>
        )}

        <div className="mt-5 border-t pt-5">
          <p className="text-sm font-medium">
            {totalPraiseCount === 1 ? "1 elogio recebido" : `${totalPraiseCount} elogios recebidos`}
          </p>
          {receivedValues.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {receivedValues.map(({ value, label }) => {
                const ValueIcon = PRAISE_VALUE_ICONS[value];
                return (
                  <li
                    key={value}
                    className="flex h-7 items-center gap-1.5 rounded-full bg-primary/8 px-2.5 text-xs font-medium text-primary"
                  >
                    <ValueIcon className="size-3.5" />
                    {label}
                    <span className="tabular-nums text-primary/70">{praiseCounts[value]}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

type PersonDetailProps = {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
};

function PersonDetail({ icon: DetailIcon, label, children }: PersonDetailProps) {
  return (
    <div className="flex items-start gap-3">
      <DetailIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-medium">{children}</dd>
      </div>
    </div>
  );
}
