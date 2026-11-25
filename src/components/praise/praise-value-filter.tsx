import Link from "next/link";
import type { ReactNode } from "react";
import { PRAISE_VALUE_ICONS } from "@/components/feed/praise-value-icons";
import { PRAISE_VALUES, type PraiseValue } from "@/lib/praise";
import { cn } from "@/lib/utils";

type PraiseValueFilterProps = {
  activeValue: PraiseValue | null;
};

export function PraiseValueFilter({ activeValue }: PraiseValueFilterProps) {
  return (
    <nav aria-label="Filtrar elogios por valor" className="flex flex-wrap gap-2">
      <FilterLink href="/praise" isActive={activeValue === null}>
        Todos
      </FilterLink>
      {PRAISE_VALUES.map(({ value, label }) => {
        const ValueIcon = PRAISE_VALUE_ICONS[value];
        return (
          <FilterLink key={value} href={`/praise?value=${value}`} isActive={activeValue === value}>
            <ValueIcon className="size-4" />
            {label}
          </FilterLink>
        );
      })}
    </nav>
  );
}

type FilterLinkProps = {
  href: string;
  isActive: boolean;
  children: ReactNode;
};

function FilterLink({ href, isActive, children }: FilterLinkProps) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm ring-1 transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        isActive
          ? "bg-primary font-medium text-primary-foreground ring-primary"
          : "bg-background text-muted-foreground ring-black/10 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
