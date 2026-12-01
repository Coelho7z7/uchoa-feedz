"use client";

import { Ellipsis } from "lucide-react";
import Link from "next/link";
import {
  ADMIN_NAVIGATION_ITEM,
  getProfileNavigationItem,
  NAVIGATION_ITEMS,
  type NavigationItem,
} from "@/components/navigation-items";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLinkItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type PhoneMoreMenuProps = {
  activeHref: string;
  profileId: string | null;
  isAdmin: boolean;
};

export function PhoneMoreMenu({ activeHref, profileId, isAdmin }: PhoneMoreMenuProps) {
  const menuItems: NavigationItem[] = [
    ...NAVIGATION_ITEMS.filter((navigationItem) => !navigationItem.isOnPhoneTabBar),
    ...(profileId ? [getProfileNavigationItem(profileId)] : []),
    ...(isAdmin ? [ADMIN_NAVIGATION_ITEM] : []),
  ];
  const isActive = menuItems.some((menuItem) => menuItem.href === activeHref);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] outline-none focus-visible:bg-muted data-popup-open:text-foreground",
          isActive ? "font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        <Ellipsis className="size-6" strokeWidth={isActive ? 2.4 : 1.8} />
        Mais
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" className="w-56">
        {menuItems.map(({ href, label, icon: ItemIcon }) => (
          <DropdownMenuLinkItem
            key={href}
            closeOnClick
            render={<Link href={href} aria-current={href === activeHref ? "page" : undefined} />}
            className={cn("h-10 gap-3 text-[0.9375rem]", href === activeHref && "font-semibold")}
          >
            <ItemIcon />
            {label}
          </DropdownMenuLinkItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
