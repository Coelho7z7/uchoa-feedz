"use client";

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { signOut } from "@/app/auth/actions";
import { UserAvatar } from "@/components/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserMenuProps = {
  profileId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
};

export function UserMenu({ profileId, fullName, email, avatarUrl }: UserMenuProps) {
  const [isSigningOut, startSignOut] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm transition-colors duration-150 outline-none hover:bg-white/8 focus-visible:ring-2 focus-visible:ring-white/60 data-popup-open:bg-white/8 lg:max-xl:justify-center"
      >
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} />
        <span className="min-w-0 flex-1 lg:max-xl:sr-only">
          <span className="block truncate font-medium">{fullName}</span>
          <span className="block truncate text-xs text-white/55">{email}</span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-white/55 lg:max-xl:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-0.5 px-2 py-1.5">
            <span className="block truncate text-sm font-semibold text-foreground">{fullName}</span>
            <span className="block truncate font-normal">{email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLinkItem closeOnClick render={<Link href={`/people/${profileId}`} />}>
          <UserRound />
          Meu perfil
        </DropdownMenuLinkItem>
        <DropdownMenuItem disabled={isSigningOut} onClick={() => startSignOut(() => signOut())}>
          <LogOut />
          {isSigningOut ? "Saindo..." : "Sair"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
