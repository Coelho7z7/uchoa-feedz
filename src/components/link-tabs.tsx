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
};

export function LinkTabs({ label, tabs }: LinkTabsProps) {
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
