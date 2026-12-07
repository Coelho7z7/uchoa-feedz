import type { ReactNode } from "react";
import { AppAside } from "@/components/app-aside";
import { AppNavigation } from "@/components/app-navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { AppTopBar } from "@/components/app-top-bar";
import { ComposeLink } from "@/components/compose-link";
import { getNavigationItem, type NavigationHref } from "@/components/navigation-items";
import { NotificationLiveUpdates } from "@/components/notification-live-updates";
import { cn } from "@/lib/utils";

type AppShellProps = {
  activeHref: NavigationHref;
  title?: string;
  backHref?: string;
  // Feed pages keep the narrow timeline column and the side widgets; wide pages use the extra room for content.
  layout?: "feed" | "wide";
  viewedPersonId?: string;
  children: ReactNode;
};

export function AppShell({
  activeHref,
  title,
  backHref,
  layout = "feed",
  viewedPersonId,
  children,
}: AppShellProps) {
  const hasAside = layout === "feed";
  // The floating button creates what the page is about. Feedbacks has its own "Novo" button and notifications
  // have nothing to create, so neither shows it.
  const hasComposeButton = activeHref !== "/feedback" && activeHref !== "/notifications";
  const isOnPraise = activeHref === "/praise";

  return (
    <div className="mx-auto flex w-full max-w-[80rem] flex-1 justify-center">
      <div className="sticky top-0 hidden h-dvh w-[5.5rem] shrink-0 sm:block lg:w-60">
        <AppSidebar activeHref={activeHref} />
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col pb-36 sm:border-x sm:pb-0",
          hasAside ? "max-w-[37.5rem]" : "max-w-[59.5rem]",
        )}
      >
        <AppTopBar title={title ?? getNavigationItem(activeHref).label} backHref={backHref} />
        {children}
      </div>
      {hasAside && (
        <aside className="sticky top-0 hidden h-dvh w-[22rem] shrink-0 space-y-4 overflow-y-auto px-6 py-3 xl:block">
          <AppAside
            isOnMural={activeHref === "/"}
            isOnCelebrations={activeHref === "/celebrations"}
            viewedPersonId={viewedPersonId}
          />
        </aside>
      )}
      {hasComposeButton && (
        <ComposeLink
          href={isOnPraise ? "/?compose=praise" : "/?compose=post"}
          label={isOnPraise ? "Elogiar" : "Publicar"}
          className="fixed right-4 bottom-20 z-40 size-14 shadow-lg sm:hidden"
          labelClassName="sr-only"
        />
      )}
      <AppNavigation
        activeHref={activeHref}
        variant="tabs"
        className="fixed inset-x-0 bottom-0 z-40 h-16 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      />
      <NotificationLiveUpdates />
    </div>
  );
}
