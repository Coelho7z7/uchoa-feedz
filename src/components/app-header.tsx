import { Suspense } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 bg-black text-white">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
        <BrandLogo />
        <Suspense fallback={<div className="size-8 animate-pulse rounded-full bg-white/10" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function CurrentUserMenu() {
  const profile = await getCurrentProfile();
  return <UserMenu fullName={profile.full_name} email={profile.email} avatarUrl={profile.avatar_url} />;
}
