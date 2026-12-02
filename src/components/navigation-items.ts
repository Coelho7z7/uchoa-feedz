import {
  Award,
  Bell,
  MessageSquareHeart,
  Network,
  Newspaper,
  PartyPopper,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

// The phone tab bar only fits four destinations; the others live under "Mais".
export const NAVIGATION_ITEMS = [
  { href: "/", label: "Mural", icon: Newspaper, isOnPhoneTabBar: true },
  { href: "/praise", label: "Elogios", icon: Award, isOnPhoneTabBar: false },
  { href: "/people", label: "Pessoas", icon: Users, isOnPhoneTabBar: true },
  { href: "/departments", label: "Setores", icon: Network, isOnPhoneTabBar: false },
  { href: "/celebrations", label: "Comemorações", icon: PartyPopper, isOnPhoneTabBar: true },
  { href: "/feedback", label: "Feedbacks", icon: MessageSquareHeart, isOnPhoneTabBar: true },
  { href: "/notifications", label: "Notificações", icon: Bell, isOnPhoneTabBar: false },
] as const satisfies (NavigationItem & { isOnPhoneTabBar: boolean })[];

export const ADMIN_NAVIGATION_ITEM = { href: "/admin", label: "RH", icon: ShieldCheck } as const satisfies NavigationItem;

type ProfileHref = `/people/${string}`;

export type NavigationHref =
  | (typeof NAVIGATION_ITEMS)[number]["href"]
  | typeof ADMIN_NAVIGATION_ITEM.href
  | ProfileHref;

export function getNavigationItem(href: NavigationHref): NavigationItem {
  const navigationItems: NavigationItem[] = [...NAVIGATION_ITEMS, ADMIN_NAVIGATION_ITEM];
  return navigationItems.find((navigationItem) => navigationItem.href === href) ?? NAVIGATION_ITEMS[0];
}

export function getProfileNavigationItem(profileId: string): NavigationItem & { href: ProfileHref } {
  return { href: `/people/${profileId}`, label: "Meu perfil", icon: UserRound };
}
