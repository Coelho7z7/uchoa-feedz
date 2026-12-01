"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { Toaster } from "sonner";
import { useThemePreference } from "@/components/theme-preference";

export function AppToaster() {
  const themePreference = useThemePreference();

  return (
    <Toaster
      position="bottom-right"
      // Phones keep a tab bar along the bottom edge, so toasts open above it.
      mobileOffset={{ bottom: "calc(4rem + 16px)" }}
      theme={themePreference}
      icons={{
        success: <CircleCheck className="size-4 text-primary" />,
        error: <CircleAlert className="size-4 text-destructive" />,
      }}
      style={{ fontFamily: "var(--font-sans)" }}
      toastOptions={{ style: { borderRadius: "0.875rem" } }}
    />
  );
}
