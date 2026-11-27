"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";

type MobileNavigationProps = {
  children: ReactNode;
};

export function MobileNavigation({ children }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);

  function closeAfterFollowingLink(event: MouseEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest("a")) {
      setIsOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 bg-black px-2 text-white lg:hidden">
      <Drawer.Root open={isOpen} onOpenChange={setIsOpen} swipeDirection="left">
        <Drawer.Trigger
          aria-label="Abrir menu"
          className="flex size-10 items-center justify-center rounded-lg transition-colors duration-150 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Menu className="size-5" />
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0" />
          <Drawer.Viewport className="fixed inset-0 z-50 flex items-stretch justify-start">
            <Drawer.Popup className="relative h-full w-72 max-w-[calc(100vw-3rem)] overflow-y-auto overscroll-contain bg-linear-to-b from-black to-[#01081a] text-white outline-none [transform:translateX(var(--drawer-swipe-movement-x))] transition-transform duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] data-swiping:select-none data-swiping:duration-0 data-starting-style:[transform:translateX(-100%)] data-ending-style:[transform:translateX(-100%)] motion-reduce:transition-opacity motion-reduce:data-starting-style:[transform:none] motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:[transform:none] motion-reduce:data-ending-style:opacity-0">
              <Drawer.Title className="sr-only">Menu</Drawer.Title>
              <Drawer.Content className="h-full" onClick={closeAfterFollowingLink}>
                {children}
              </Drawer.Content>
              <Drawer.Close
                aria-label="Fechar menu"
                className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-lg text-white/70 transition-colors duration-150 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <X className="size-5" />
              </Drawer.Close>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
      <Link
        href="/"
        className="flex h-10 items-center rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <BrandLogo />
      </Link>
    </header>
  );
}
