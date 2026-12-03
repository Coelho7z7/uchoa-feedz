"use client";

import { PenLine } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { cn } from "@/lib/utils";

type ComposeLinkProps = {
  href?: string;
  label?: string;
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
};

export function ComposeLink({
  href = "/?compose=post",
  label = "Publicar",
  className,
  iconClassName,
  labelClassName,
}: ComposeLinkProps) {
  const pathname = usePathname();

  // The Mural already has the composer, so opening it there only changes the address instead of reloading the feed.
  function openComposerInPlace(event: MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/" || event.metaKey || event.ctrlKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    window.history.pushState(null, "", href);
    window.scrollTo({ top: 0 });
  }

  return (
    <Link
      href={href}
      onClick={openComposerInPlace}
      aria-label={label}
      className={cn(
        "flex items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground transition-[background-color,scale] duration-150 outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]",
        className,
      )}
    >
      <PenLine className={cn("size-6", iconClassName)} />
      <span className={labelClassName}>{label}</span>
    </Link>
  );
}
