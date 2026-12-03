"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type BackButtonProps = {
  fallbackHref: string;
};

export function BackButton({ fallbackHref }: BackButtonProps) {
  const router = useRouter();

  // A page opened straight from a shared link has nothing behind it, so it goes to its parent page instead.
  function goBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  }

  return (
    <Button variant="ghost" size="icon" onClick={goBack} aria-label="Voltar" className="-ml-2 shrink-0 rounded-full">
      <ArrowLeft className="size-5" />
    </Button>
  );
}
