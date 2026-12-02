import Link from "next/link";
import { Suspense } from "react";
import {
  ADMIN_NAVIGATION_ITEM,
  getProfileNavigationItem,
  NAVIGATION_ITEMS,
  type NavigationHref,
  type NavigationItem,
} from "@/components/navigation-items";
import { PhoneMoreMenu } from "@/components/phone-more-menu";
import { getCurrentProfile } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AppNavigationProps = {
  activeHref: NavigationHref;
  variant: "sidebar" | "tabs";
  className?: string;
};

export function AppNavigation({ activeHref, variant, className }: AppNavigationProps) {
  if (variant === "tabs") {
    return (
      <nav aria-label="Principal" className={className}>
        <ul className="flex h-full items-stretch">
          {NAVIGATION_ITEMS.filter((navigationItem) => navigationItem.isOnPhoneTabBar).map((navigationItem) => (
            <li key={navigationItem.href} className="flex-1">
              <TabLink navigationItem={navigationItem} isActive={navigationItem.href === activeHref} />
            </li>
          ))}
          <li className="flex-1">
            <Suspense fallback={<PhoneMoreMenu activeHref={activeHref} profileId={null} isAdmin={false} />}>
              <ViewerPhoneMoreMenu activeHref={activeHref} />
            </Suspense>
          </li>
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Principal" className={className}>
      <ul className="space-y-0.5">
        {NAVIGATION_ITEMS.map((navigationItem) => (
          <li key={navigationItem.href}>
            <SidebarLink navigationItem={navigationItem} isActive={navigationItem.href === activeHref} />
          </li>
        ))}
        <Suspense fallback={null}>
          <ViewerSidebarLinks activeHref={activeHref} />
        </Suspense>
      </ul>
    </nav>
  );
}

async function ViewerSidebarLinks({ activeHref }: { activeHref: NavigationHref }) {
  const profile = await getCurrentProfile();
  const profileNavigationItem = getProfileNavigationItem(profile.id);

  return (
    <>
      <li>
        <SidebarLink navigationItem={profileNavigationItem} isActive={profileNavigationItem.href === activeHref} />
      </li>
      {profile.role === "admin" && (
        <li>
          <SidebarLink navigationItem={ADMIN_NAVIGATION_ITEM} isActive={ADMIN_NAVIGATION_ITEM.href === activeHref} />
        </li>
      )}
    </>
  );
}

async function ViewerPhoneMoreMenu({ activeHref }: { activeHref: NavigationHref }) {
  const profile = await getCurrentProfile();
  return <PhoneMoreMenu activeHref={activeHref} profileId={profile.id} isAdmin={profile.role === "admin"} />;
}

type NavigationLinkProps = {
  navigationItem: NavigationItem;
  isActive: boolean;
};

function TabLink({ navigationItem, isActive }: NavigationLinkProps) {
  const { href, label, icon: LinkIcon } = navigationItem;

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] outline-none focus-visible:bg-muted",
        isActive ? "font-semibold text-foreground" : "text-muted-foreground",
      )}
    >
      <LinkIcon className="size-6" strokeWidth={isActive ? 2.4 : 1.8} />
      {label}
    </Link>
  );
}

function SidebarLink({ navigationItem, isActive }: NavigationLinkProps) {
  const { href, label, icon: LinkIcon } = navigationItem;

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
        <LinkIcon className="size-6 shrink-0" strokeWidth={isActive ? 2.4 : 1.8} />
        <span className="max-xl:sr-only">{label}</span>
      </span>
    </Link>
  );
}
