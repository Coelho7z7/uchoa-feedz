"use client";

import { ChevronDown, LogOut, Monitor, Moon, Sun, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { signOut } from "@/app/auth/actions";
import { saveThemePreference, useThemePreference } from "@/components/theme-preference";
import { UserAvatar } from "@/components/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isThemePreference, THEME_PREFERENCES, type ThemePreference } from "@/lib/theme";

const THEME_ICONS: Record<ThemePreference, LucideIcon> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

type UserMenuProps = {
  profileId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
};

export function UserMenu({ profileId, fullName, email, avatarUrl }: UserMenuProps) {
  const [isSigningOut, startSignOut] = useTransition();
  const themePreference = useThemePreference();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full p-1 text-sm transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted sm:pr-3">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} />
        <span className="sr-only max-w-48 truncate font-medium sm:not-sr-only">{fullName}</span>
        <ChevronDown className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" className="w-60">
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
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={themePreference}
          onValueChange={(value: string) => {
            if (isThemePreference(value)) {
              saveThemePreference(value);
            }
          }}
        >
          <DropdownMenuLabel>Tema</DropdownMenuLabel>
          {THEME_PREFERENCES.map(({ value, label }) => {
            const ThemeIcon = THEME_ICONS[value];
            return (
              <DropdownMenuRadioItem key={value} value={value}>
                <ThemeIcon />
                {label}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={isSigningOut} onClick={() => startSignOut(() => signOut())}>
          <LogOut />
          {isSigningOut ? "Saindo..." : "Sair"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
