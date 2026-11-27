import { Award, Newspaper, PartyPopper, ShieldCheck, Users, type LucideIcon } from "lucide-react";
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
  { href: "/praise", label: "Elogios", icon: Award },
  { href: "/people", label: "Pessoas", icon: Users },
  { href: "/celebrations", label: "Comemorações", icon: PartyPopper },
] as const satisfies NavigationItem[];

const ADMIN_NAVIGATION_ITEM = { href: "/admin", label: "RH", icon: ShieldCheck } as const satisfies NavigationItem;

export type NavigationHref = (typeof NAVIGATION_ITEMS)[number]["href"] | typeof ADMIN_NAVIGATION_ITEM.href;

type AppNavigationProps = {
  activeHref: NavigationHref;
};

export function AppNavigation({ activeHref }: AppNavigationProps) {
  return (
    <nav
      aria-label="Principal"
      className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto border-t border-white/10 px-2 [scrollbar-width:none] md:order-none md:mx-0 md:w-auto md:flex-1 md:border-0 md:px-0"
    >
      <ul className="flex">
        {NAVIGATION_ITEMS.map((navigationItem) => (
          <li key={navigationItem.href}>
            <NavigationTab navigationItem={navigationItem} isActive={navigationItem.href === activeHref} />
          </li>
        ))}
        <Suspense fallback={null}>
          <AdminNavigationTab isActive={activeHref === ADMIN_NAVIGATION_ITEM.href} />
        </Suspense>
      </ul>
    </nav>
  );
}

async function AdminNavigationTab({ isActive }: { isActive: boolean }) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return null;
  }

  return (
    <li>
      <NavigationTab navigationItem={ADMIN_NAVIGATION_ITEM} isActive={isActive} />
    </li>
  );
}

type NavigationTabProps = {
  navigationItem: NavigationItem;
  isActive: boolean;
};

function NavigationTab({ navigationItem, isActive }: NavigationTabProps) {
  const { href, label, icon: TabIcon } = navigationItem;

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "relative flex h-11 items-center gap-2 px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-inset md:h-16",
        isActive ? "text-white" : "text-white/60 hover:text-white",
      )}
    >
      <TabIcon className="size-4" />
      {label}
      {isActive && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}
    </Link>
  );
}
