"use client";

import { LogOut, UserRound } from "lucide-react";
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
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1 text-sm font-medium transition-colors outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-white/10">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} />
        <span className="hidden sm:inline">{fullName.split(" ")[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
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
