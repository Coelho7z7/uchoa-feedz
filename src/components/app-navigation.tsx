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
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { getUnreadNotificationCount } from "@/lib/notifications";
import { cn } from "@/lib/utils";

const MAXIMUM_DISPLAYED_UNREAD_COUNT = 9;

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
              <NavigationLink variant="tabs" navigationItem={navigationItem} isActive={navigationItem.href === activeHref} />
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
            <NavigationLink
              variant="sidebar"
              navigationItem={navigationItem}
              isActive={navigationItem.href === activeHref}
            />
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
  unreadCount?: number;
};

function NavigationLink({ variant, ...linkProps }: NavigationLinkProps & { variant: AppNavigationProps["variant"] }) {
  const VariantLink = variant === "sidebar" ? SidebarLink : TabLink;
  if (linkProps.navigationItem.href !== "/notifications") {
    return <VariantLink {...linkProps} />;
  }

  return (
    <Suspense fallback={<VariantLink {...linkProps} />}>
      <ViewerNotificationsLink VariantLink={VariantLink} {...linkProps} />
    </Suspense>
  );
}

async function ViewerNotificationsLink({
  VariantLink,
  ...linkProps
}: NavigationLinkProps & { VariantLink: typeof SidebarLink }) {
  const unreadCount = await getUnreadNotificationCount(await getCurrentUserId());
  return <VariantLink {...linkProps} unreadCount={unreadCount} />;
}

function getAccessibleLabel(label: string, unreadCount = 0) {
  return unreadCount > 0 ? `${label}, ${unreadCount} não lidas` : undefined;
}

function UnreadBadge({ unreadCount = 0 }: { unreadCount?: number }) {
  if (unreadCount === 0) {
    return null;
  }

  return (
    <span
      aria-hidden
      className="absolute -top-1.5 -right-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.65rem] leading-none font-bold text-primary-foreground tabular-nums ring-2 ring-background"
    >
      {unreadCount > MAXIMUM_DISPLAYED_UNREAD_COUNT ? `${MAXIMUM_DISPLAYED_UNREAD_COUNT}+` : unreadCount}
    </span>
  );
}

function TabLink({ navigationItem, isActive, unreadCount }: NavigationLinkProps) {
  const { href, label, icon: LinkIcon } = navigationItem;

  return (
    <Link
      href={href}
      aria-label={getAccessibleLabel(label, unreadCount)}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] outline-none focus-visible:bg-muted",
        isActive ? "font-semibold text-foreground" : "text-muted-foreground",
      )}
    >
      <span className="relative">
        <LinkIcon className="size-6" strokeWidth={isActive ? 2.4 : 1.8} />
        <UnreadBadge unreadCount={unreadCount} />
      </span>
      {label}
    </Link>
  );
}

function SidebarLink({ navigationItem, isActive, unreadCount }: NavigationLinkProps) {
  const { href, label, icon: LinkIcon } = navigationItem;

  return (
    <Link
      href={href}
      title={label}
      aria-label={getAccessibleLabel(label, unreadCount)}
      aria-current={isActive ? "page" : undefined}
      className="group/navigation flex outline-none max-lg:justify-center"
    >
      <span
        className={cn(
          "flex h-11 items-center gap-3.5 rounded-full px-3 text-base whitespace-nowrap transition-colors duration-150 group-hover/navigation:bg-foreground/8 group-focus-visible/navigation:ring-3 group-focus-visible/navigation:ring-ring/50 lg:pr-5",
          isActive ? "font-bold" : "font-normal",
        )}
      >
        <span className="relative shrink-0">
          <LinkIcon className="size-6" strokeWidth={isActive ? 2.4 : 1.8} />
          <UnreadBadge unreadCount={unreadCount} />
        </span>
        <span className="max-lg:sr-only">{label}</span>
      </span>
    </Link>
  );
}
