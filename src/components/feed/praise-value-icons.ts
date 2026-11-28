import { BadgeCheck, Flame, Handshake, HardHat, Lightbulb, Target, type LucideIcon } from "lucide-react";
import type { PraiseValue } from "@/lib/praise";

export const PRAISE_VALUE_ICONS: Record<PraiseValue, LucideIcon> = {
  teamwork: Handshake,
  commitment: Target,
  quality: BadgeCheck,
  safety: HardHat,
  innovation: Lightbulb,
  attitude: Flame,
};
