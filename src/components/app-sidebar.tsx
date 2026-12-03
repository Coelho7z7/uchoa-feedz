import Link from "next/link";
import { Suspense } from "react";
import { AppNavigation } from "@/components/app-navigation";
import { BrandLogo } from "@/components/brand-logo";
import { ComposeLink } from "@/components/compose-link";
import type { NavigationHref } from "@/components/navigation-items";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";

type AppSidebarProps = {
  activeHref: NavigationHref;
};

export function AppSidebar({ activeHref }: AppSidebarProps) {
  return (
    <div className="flex h-full flex-col overflow-y-auto px-2 [scrollbar-width:none] lg:px-3">
      <Link
        href="/"
        className="mt-auto mb-1 flex h-12 shrink-0 items-center rounded-full px-3 outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50 max-lg:mx-auto max-lg:justify-center"
      >
        <BrandLogo className="text-lg" labelClassName="max-lg:sr-only" />
      </Link>
      <AppNavigation activeHref={activeHref} variant="sidebar" />
      <ComposeLink
        className="mt-3 size-12 shrink-0 shadow-md max-lg:mx-auto lg:h-11 lg:w-full lg:text-[0.9375rem]"
        iconClassName="lg:hidden"
        labelClassName="max-lg:sr-only"
      />
      <div className="mt-4 mb-auto py-3">
        <Suspense fallback={<div className="mx-auto size-16 animate-pulse rounded-full bg-muted lg:w-full" />}>
          <CurrentUserAccount />
        </Suspense>
      </div>
    </div>
  );
}

async function CurrentUserAccount() {
  const profile = await getCurrentProfile();
  return (
    <UserMenu
      variant="account"
      profileId={profile.id}
      fullName={profile.full_name}
      email={profile.email}
      avatarUrl={profile.avatar_url}
    />
  );
}
