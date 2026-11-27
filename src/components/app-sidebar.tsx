import Link from "next/link";
import { Suspense } from "react";
import { AppNavigation, type NavigationHref } from "@/components/app-navigation";
import { BrandLogo } from "@/components/brand-logo";
import { BrandStripes } from "@/components/brand-stripes";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";

type AppSidebarProps = {
  activeHref: NavigationHref;
};

export function AppSidebar({ activeHref }: AppSidebarProps) {
  return (
    <div className="relative isolate flex h-full flex-col overflow-hidden">
      <BrandStripes
        hasEntrance={false}
        className="absolute inset-x-0 bottom-0 -z-10 h-72 w-full opacity-30 mask-t-from-30% mask-t-to-90%"
      />
      <Link
        href="/"
        className="flex h-16 shrink-0 items-center px-5 outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-inset lg:max-xl:justify-center lg:max-xl:px-0"
      >
        <BrandLogo labelClassName="lg:max-xl:sr-only" />
      </Link>
      <div className="mt-2 flex-1 overflow-y-auto">
        <AppNavigation activeHref={activeHref} />
      </div>
      <div className="border-t border-white/10 p-3">
        <Suspense fallback={<div className="h-14 animate-pulse rounded-lg bg-white/5" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </div>
  );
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
