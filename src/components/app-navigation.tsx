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

type AppNavigationProps = {
  activeHref: NavigationHref;
};

export function AppNavigation({ activeHref }: AppNavigationProps) {
  return (
    <nav aria-label="Principal" className="px-3">
      <ul className="space-y-1">
        {NAVIGATION_ITEMS.map((navigationItem) => (
          <li key={navigationItem.href}>
            <NavigationLink navigationItem={navigationItem} isActive={navigationItem.href === activeHref} />
          </li>
        ))}
        <Suspense fallback={null}>
          <AdminNavigationLink isActive={activeHref === ADMIN_NAVIGATION_ITEM.href} />
        </Suspense>
      </ul>
    </nav>
  );
}

async function AdminNavigationLink({ isActive }: { isActive: boolean }) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return null;
  }

  return (
    <li>
      <NavigationLink navigationItem={ADMIN_NAVIGATION_ITEM} isActive={isActive} />
    </li>
  );
}

type NavigationLinkProps = {
  navigationItem: NavigationItem;
  isActive: boolean;
};

function NavigationLink({ navigationItem, isActive }: NavigationLinkProps) {
  const { href, label, icon: LinkIcon } = navigationItem;

  return (
    <Link
      href={href}
      title={label}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-white/60 lg:max-xl:justify-center lg:max-xl:px-0",
        isActive ? "bg-primary text-white" : "text-white/65 hover:bg-white/8 hover:text-white",
      )}
    >
      <LinkIcon className="size-[1.125rem] shrink-0" />
      <span className="lg:max-xl:sr-only">{label}</span>
    </Link>
  );
}
