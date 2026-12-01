import { MessageSquareHeart, Newspaper, PartyPopper, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { cn } from "@/lib/utils";

type NavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const NAVIGATION_ITEMS = [
  { href: "/", label: "Mural", icon: Newspaper },
  { href: "/people", label: "Pessoas", icon: Users },
  { href: "/feedback", label: "Feedbacks", icon: MessageSquareHeart },
  { href: "/celebrations", label: "Comemorações", icon: PartyPopper },
] as const satisfies NavigationItem[];

const ADMIN_NAVIGATION_ITEM = { href: "/admin", label: "RH", icon: ShieldCheck } as const satisfies NavigationItem;

export type NavigationHref = (typeof NAVIGATION_ITEMS)[number]["href"] | typeof ADMIN_NAVIGATION_ITEM.href;

export function getNavigationItem(href: NavigationHref): NavigationItem {
  const navigationItems: NavigationItem[] = [...NAVIGATION_ITEMS, ADMIN_NAVIGATION_ITEM];
  return navigationItems.find((navigationItem) => navigationItem.href === href) ?? NAVIGATION_ITEMS[0];
}

type NavigationVariant = "sidebar" | "tabs";

type AppNavigationProps = {
  activeHref: NavigationHref;
  variant: NavigationVariant;
  className?: string;
};

export function AppNavigation({ activeHref, variant, className }: AppNavigationProps) {
  return (
    <nav aria-label="Principal" className={className}>
      <ul className={cn(variant === "sidebar" ? "space-y-0.5" : "flex h-full items-stretch")}>
        {NAVIGATION_ITEMS.map((navigationItem) => (
          <li key={navigationItem.href} className={cn(variant === "tabs" && "flex-1")}>
            <NavigationLink
              navigationItem={navigationItem}
              isActive={navigationItem.href === activeHref}
              variant={variant}
            />
          </li>
        ))}
        <Suspense fallback={null}>
          <AdminNavigationLink isActive={activeHref === ADMIN_NAVIGATION_ITEM.href} variant={variant} />
        </Suspense>
      </ul>
    </nav>
  );
}

async function AdminNavigationLink({ isActive, variant }: { isActive: boolean; variant: NavigationVariant }) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return null;
  }

  return (
    <li className={cn(variant === "tabs" && "flex-1")}>
      <NavigationLink navigationItem={ADMIN_NAVIGATION_ITEM} isActive={isActive} variant={variant} />
    </li>
  );
}

type NavigationLinkProps = {
  navigationItem: NavigationItem;
  isActive: boolean;
  variant: NavigationVariant;
};

function NavigationLink({ navigationItem, isActive, variant }: NavigationLinkProps) {
  const { href, label, icon: LinkIcon } = navigationItem;
  const iconStrokeWidth = isActive ? 2.4 : 1.8;

  if (variant === "tabs") {
    return (
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex h-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] outline-none focus-visible:bg-muted",
          isActive ? "font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        <LinkIcon className="size-6" strokeWidth={iconStrokeWidth} />
        {label}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      title={label}
      aria-current={isActive ? "page" : undefined}
      className="group/navigation flex outline-none max-xl:justify-center"
    >
      <span
        className={cn(
          "flex h-11 items-center gap-3.5 rounded-full px-3 text-base whitespace-nowrap transition-colors duration-150 group-hover/navigation:bg-foreground/8 group-focus-visible/navigation:ring-3 group-focus-visible/navigation:ring-ring/50 xl:pr-5",
          isActive ? "font-bold" : "font-normal",
        )}
      >
        <LinkIcon className="size-6 shrink-0" strokeWidth={iconStrokeWidth} />
        <span className="max-xl:sr-only">{label}</span>
      </span>
    </Link>
  );
}
