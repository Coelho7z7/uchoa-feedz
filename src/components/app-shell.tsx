import type { ReactNode } from "react";
import type { NavigationHref } from "@/components/app-navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileNavigation } from "@/components/mobile-navigation";

type AppShellProps = {
  activeHref: NavigationHref;
  children: ReactNode;
};

export function AppShell({ activeHref, children }: AppShellProps) {
  const sidebar = <AppSidebar activeHref={activeHref} />;

  return (
    <div className="flex flex-1 items-start bg-canvas">
      <aside className="sticky top-0 hidden h-dvh w-[4.5rem] shrink-0 bg-linear-to-b from-black to-[#01081a] text-white lg:block xl:w-60">
        {sidebar}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col self-stretch">
        <MobileNavigation>{sidebar}</MobileNavigation>
        {children}
      </div>
    </div>
  );
}
