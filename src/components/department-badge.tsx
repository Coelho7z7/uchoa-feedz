import {
  Building2,
  Calculator,
  CalendarRange,
  Cpu,
  Crown,
  DraftingCompass,
  FolderKanban,
  HardHat,
  HeartHandshake,
  KeyRound,
  Landmark,
  PackageSearch,
  Palette,
  Scale,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { getDepartmentHref, getDepartmentLabel, type Department } from "@/lib/departments";
import { cn } from "@/lib/utils";

type DepartmentStyle = {
  icon: LucideIcon;
  badgeClassName: string;
  bannerClassName: string;
};

export const DEPARTMENT_STYLES: Record<Department, DepartmentStyle> = {
  board: { icon: Crown, badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300", bannerClassName: "from-amber-400 to-amber-600" },
  engineering: {
    icon: Building2,
    badgeClassName: "bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300",
    bannerClassName: "from-orange-400 to-orange-600",
  },
  projects: {
    icon: DraftingCompass,
    badgeClassName: "bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
    bannerClassName: "from-indigo-400 to-indigo-600",
  },
  budgeting: { icon: Calculator, badgeClassName: "bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300", bannerClassName: "from-teal-400 to-teal-600" },
  planning: { icon: CalendarRange, badgeClassName: "bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300", bannerClassName: "from-cyan-400 to-cyan-600" },
  procurement: {
    icon: PackageSearch,
    badgeClassName: "bg-yellow-100 text-yellow-800 dark:bg-yellow-400/15 dark:text-yellow-300",
    bannerClassName: "from-yellow-400 to-yellow-600",
  },
  finance: { icon: Landmark, badgeClassName: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300", bannerClassName: "from-emerald-400 to-emerald-600" },
  human_resources: {
    icon: HeartHandshake,
    badgeClassName: "bg-pink-100 text-pink-700 dark:bg-pink-400/15 dark:text-pink-300",
    bannerClassName: "from-pink-400 to-pink-600",
  },
  sales: { icon: KeyRound, badgeClassName: "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300", bannerClassName: "from-rose-400 to-rose-600" },
  marketing: { icon: Palette, badgeClassName: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300", bannerClassName: "from-violet-400 to-violet-600" },
  legal: { icon: Scale, badgeClassName: "bg-slate-200 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300", bannerClassName: "from-slate-400 to-slate-600" },
  technology: { icon: Cpu, badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300", bannerClassName: "from-sky-400 to-sky-600" },
  administration: {
    icon: FolderKanban,
    badgeClassName: "bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    bannerClassName: "from-blue-400 to-blue-600",
  },
  quality_safety: { icon: HardHat, badgeClassName: "bg-lime-100 text-lime-800 dark:bg-lime-400/15 dark:text-lime-300", bannerClassName: "from-lime-400 to-lime-600" },
};

type DepartmentBadgeProps = {
  department: Department | null;
  withLabel?: boolean;
  isLinked?: boolean;
  className?: string;
};

const LINKED_BADGE_CLASS_NAME =
  "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-3 outline-none transition-shadow duration-150 hover:ring-2 hover:ring-current/25 focus-visible:ring-3 focus-visible:ring-ring/50";

export function DepartmentBadge({ department, withLabel = false, isLinked = false, className }: DepartmentBadgeProps) {
  if (!department) {
    return null;
  }

  const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[department];
  const label = getDepartmentLabel(department);

  if (withLabel) {
    const pillClassName = cn(
      "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
      badgeClassName,
      isLinked && LINKED_BADGE_CLASS_NAME,
      className,
    );
    const pillContent = (
      <>
        <DepartmentIcon aria-hidden className="size-3.5" />
        {label}
      </>
    );

    return isLinked ? (
      <Link href={getDepartmentHref(department)} className={pillClassName}>
        {pillContent}
      </Link>
    ) : (
      <span className={pillClassName}>{pillContent}</span>
    );
  }

  const iconClassName = cn(
    "group/department relative inline-flex size-5 shrink-0 items-center justify-center rounded-md",
    badgeClassName,
    isLinked && LINKED_BADGE_CLASS_NAME,
    className,
  );
  const iconContent = (
    <>
      <DepartmentIcon aria-hidden className="size-3" />
      <span className="sr-only">{label}</span>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 pointer-coarse:hidden -translate-x-1/2 origin-bottom scale-95 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/department:scale-100 group-hover/department:opacity-100 group-hover/department:delay-100 group-focus-visible/department:scale-100 group-focus-visible/department:opacity-100"
      >
        {label}
      </span>
    </>
  );

  return isLinked ? (
    <Link href={getDepartmentHref(department)} className={iconClassName}>
      {iconContent}
    </Link>
  ) : (
    <span className={iconClassName}>{iconContent}</span>
  );
}
