import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getNavigationItem, type NavigationHref } from "@/components/app-navigation";
import { BrandLogo } from "@/components/brand-logo";
import { MobileNavigation } from "@/components/mobile-navigation";
import { NotificationBell } from "@/components/notification-bell";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";
import { getNotificationInbox } from "@/lib/notifications";

type AppTopBarProps = {
  activeHref: NavigationHref;
  sidebar: ReactNode;
};

export function AppTopBar({ activeHref, sidebar }: AppTopBarProps) {
  const { label, icon: SectionIcon } = getNavigationItem(activeHref);

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 border-b border-foreground/5 bg-background/85 px-2 backdrop-blur-md lg:h-16 lg:px-6">
      <div className="flex items-center gap-1 lg:hidden">
        <MobileNavigation>{sidebar}</MobileNavigation>
        <Link
          href="/"
          className="flex h-10 items-center rounded-lg px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <BrandLogo />
        </Link>
      </div>
      <p className="hidden items-center gap-2 text-[0.95rem] font-semibold lg:flex">
        <SectionIcon className="size-4 text-muted-foreground" />
        {label}
      </p>
      <div className="ml-auto flex items-center gap-1">
        <Suspense fallback={<div className="size-10" />}>
          <CurrentUserNotifications />
        </Suspense>
        <Suspense fallback={<div className="size-10 animate-pulse rounded-full bg-muted" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function CurrentUserNotifications() {
  const profile = await getCurrentProfile();
  const inbox = await getNotificationInbox(profile.id);
  return <NotificationBell viewerId={profile.id} inbox={inbox} />;
}

async function CurrentUserMenu() {
  const profile = await getCurrentProfile();
  return (
    <UserMenu
      profileId={profile.id}
      fullName={profile.full_name}
      email={profile.email}
      avatarUrl={profile.avatar_url}
    />
  );
}
