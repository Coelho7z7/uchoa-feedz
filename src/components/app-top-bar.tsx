import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { MobileNavigation } from "@/components/mobile-navigation";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";

type AppTopBarProps = {
  sidebar: ReactNode;
};

export function AppTopBar({ sidebar }: AppTopBarProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 bg-black px-2 text-white lg:h-16 lg:px-6">
      <div className="flex items-center gap-1 lg:hidden">
        <MobileNavigation>{sidebar}</MobileNavigation>
        <Link
          href="/"
          className="flex h-10 items-center rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <BrandLogo />
        </Link>
      </div>
      <div className="ml-auto">
        <Suspense fallback={<div className="size-10 animate-pulse rounded-full bg-white/10" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute top-full left-0 hidden size-6 bg-[radial-gradient(circle_at_100%_100%,transparent_calc(1.5rem-0.5px),black_1.5rem)] lg:block"
      />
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
