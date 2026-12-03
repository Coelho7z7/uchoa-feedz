import Link from "next/link";
import { cn } from "@/lib/utils";

export type LinkTab = {
  href: string;
  label: string;
  isActive: boolean;
};

type LinkTabsProps = {
  label: string;
  tabs: LinkTab[];
  // Sections of a timeline page sit under the header across the whole column; pills are for filters inside a panel.
  variant?: "underline" | "pills";
};

export function LinkTabs({ label, tabs, variant = "underline" }: LinkTabsProps) {
  if (variant === "underline") {
    return (
      <nav aria-label={label} className="flex overflow-x-auto border-b [scrollbar-width:none]">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            scroll={false}
            aria-current={tab.isActive ? "page" : undefined}
            className={cn(
              "flex h-13 min-w-fit flex-1 justify-center px-2.5 text-sm whitespace-nowrap sm:px-4 sm:text-[0.9375rem] transition-colors duration-150 outline-none hover:bg-foreground/5 focus-visible:bg-foreground/5",
              tab.isActive ? "font-bold text-foreground" : "font-medium text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "relative flex items-center",
                tab.isActive && "after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:rounded-full after:bg-primary",
              )}
            >
              {tab.label}
            </span>
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label={label}
      className="inline-flex max-w-full overflow-x-auto rounded-full [scrollbar-width:none] bg-background p-1 shadow-xs ring-1 ring-border"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          scroll={false}
          aria-current={tab.isActive ? "page" : undefined}
          className={cn(
            "flex h-8 shrink-0 items-center rounded-full pointer-coarse:h-11 px-3.5 text-sm font-medium whitespace-nowrap transition-[background-color,color] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            tab.isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
