import Link from "next/link";
import { Suspense } from "react";
import { AppNavigation, type NavigationHref } from "@/components/app-navigation";
import { BrandLogo } from "@/components/brand-logo";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";

type AppHeaderProps = {
  activeHref: NavigationHref;
};

export function AppHeader({ activeHref }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-black text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between px-4 md:flex-nowrap md:gap-6">
        <Link
          href="/"
          className="flex h-16 items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <BrandLogo />
        </Link>
        <AppNavigation activeHref={activeHref} />
        <Suspense fallback={<div className="size-8 animate-pulse rounded-full bg-white/10" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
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
