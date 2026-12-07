"use client";

import { Ellipsis, LogOut, Monitor, Moon, ShieldCheck, Sun, UserRound, type LucideIcon } from "lucide-react";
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
import { cn } from "@/lib/utils";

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
  variant: "account" | "avatar";
};

export function UserMenu({ profileId, fullName, email, avatarUrl, variant }: UserMenuProps) {
  const isAccount = variant === "account";
  const [isSigningOut, startSignOut] = useTransition();
  const themePreference = useThemePreference();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Conta de ${fullName}`}
        className={cn(
          "flex items-center rounded-full text-left transition-colors duration-150 outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-foreground/8",
          isAccount ? "w-full gap-3 p-3 max-lg:justify-center max-lg:p-2" : "p-0.5 pointer-coarse:p-1.5",
        )}
      >
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size={isAccount ? "lg" : "default"} />
        {isAccount && (
          <>
            <span className="min-w-0 flex-1 max-lg:hidden">
              <span className="block truncate text-[0.9375rem] font-bold">{fullName}</span>
              <span className="block truncate text-sm text-muted-foreground">{email}</span>
            </span>
            <Ellipsis className="size-5 shrink-0 max-lg:hidden" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isAccount ? "top" : "bottom"} align="start" className="w-60">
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
        <DropdownMenuLinkItem closeOnClick render={<Link href="/privacy" />}>
          <ShieldCheck />
          Privacidade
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
