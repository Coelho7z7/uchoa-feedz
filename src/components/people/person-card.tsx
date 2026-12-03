import { Award, BriefcaseBusiness, Cake, Mail, MessageSquareHeart, type LucideIcon } from "lucide-react";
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
    <section className="border-b">
      <div aria-hidden className="relative h-32 overflow-hidden bg-linear-to-br from-brand to-brand-deep sm:h-48">
        {DepartmentIcon && (
          <DepartmentIcon className="absolute -right-4 -bottom-10 size-48 -rotate-12 text-white/15" strokeWidth={1.5} />
        )}
      </div>
      <div className="px-4 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="relative -mt-12 [&_[data-slot=avatar]]:ring-4 [&_[data-slot=avatar]]:ring-background sm:-mt-14">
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
          {!isViewer && (
            <div className="mt-3 flex gap-2">
              <Link
                href={`/feedback?to=${personProfile.id}`}
                className={cn(buttonVariants({ variant: "outline" }), "h-9 rounded-full px-4 font-bold max-sm:w-9 max-sm:px-0 max-sm:pointer-coarse:w-11")}
              >
                <MessageSquareHeart />
                <span className="sr-only sm:not-sr-only">Enviar feedback</span>
              </Link>
              <Link
                href={`/?praise=${personProfile.id}`}
                className={cn(buttonVariants(), "h-9 rounded-full px-4 font-bold")}
              >
                <Award />
                Elogiar
              </Link>
            </div>
          )}
        </div>
        <h2 className="mt-3 flex items-center gap-2 text-xl font-extrabold tracking-tight break-words">
          {personProfile.full_name}
          <DepartmentBadge department={personProfile.department} isLinked />
        </h2>
        <p className="text-muted-foreground">{personProfile.job_title ?? "Cargo não informado"}</p>

        <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          {personProfile.hireDate && (
            <PersonDetail icon={BriefcaseBusiness} label="Na Uchôa desde">
              {hireDateFormatter.format(new Date(`${personProfile.hireDate}T00:00:00Z`))}
            </PersonDetail>
          )}
          {personProfile.birthday && (
            <PersonDetail icon={Cake} label="Aniversário em">
              {formatBirthday(personProfile.birthday)}
            </PersonDetail>
          )}
          <PersonDetail icon={Mail} label="E-mail" isLabelHidden>
            <a
              href={`mailto:${personProfile.email}`}
              className="break-all text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {personProfile.email}
            </a>
          </PersonDetail>
        </dl>

        <p className="mt-3 text-sm text-muted-foreground">
          {totalPraiseCount === 0 ? (
            "Ainda sem elogios"
          ) : (
            <>
              <span className="font-bold text-foreground tabular-nums">{totalPraiseCount}</span>{" "}
              {totalPraiseCount === 1 ? "elogio recebido" : "elogios recebidos"}
            </>
          )}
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
    </section>
  );
}

type PersonDetailProps = {
  icon: LucideIcon;
  label: string;
  isLabelHidden?: boolean;
  children: ReactNode;
};

function PersonDetail({ icon: DetailIcon, label, isLabelHidden = false, children }: PersonDetailProps) {
  return (
    <div className="flex min-w-0 items-center gap-1">
      <DetailIcon aria-hidden className="mr-0.5 size-4 shrink-0" />
      <dt className={cn(isLabelHidden && "sr-only")}>{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}
