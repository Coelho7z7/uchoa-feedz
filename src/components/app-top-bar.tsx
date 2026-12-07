import { Suspense } from "react";
import { BackButton } from "@/components/back-button";
import { UserMenu } from "@/components/user-menu";
import { getCurrentProfile } from "@/lib/auth";

type AppTopBarProps = {
  title: string;
  // Pages opened from somewhere else (a post, a profile, a department) get a way back instead of the account menu.
  backHref?: string;
};

export function AppTopBar({ title, backHref }: AppTopBarProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-md">
      {backHref ? (
        <BackButton fallbackHref={backHref} />
      ) : (
        <div className="sm:hidden">
          <Suspense fallback={<div className="size-9 animate-pulse rounded-full bg-muted" />}>
            <CurrentUserAvatarMenu />
          </Suspense>
        </div>
      )}
      <h1 className="min-w-0 truncate text-xl font-bold tracking-tight">{title}</h1>
    </header>
  );
}

async function CurrentUserAvatarMenu() {
  const profile = await getCurrentProfile();
  return (
    <UserMenu
      variant="avatar"
      profileId={profile.id}
      fullName={profile.full_name}
      email={profile.email}
      avatarUrl={profile.avatar_url}
    />
  );
}
