import { Lightbulb, Sparkles, type LucideIcon } from "lucide-react";
import type { FeedbackKind } from "@/lib/feedback";

export const FEEDBACK_KIND_STYLES: Record<FeedbackKind, { icon: LucideIcon; chipClassName: string }> = {
  recognition: { icon: Sparkles, chipClassName: "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300" },
  suggestion: { icon: Lightbulb, chipClassName: "bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300" },
};
