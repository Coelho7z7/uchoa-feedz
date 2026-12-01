import { PenLine } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ComposeLinkProps = {
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
};

export function ComposeLink({ className, iconClassName, labelClassName }: ComposeLinkProps) {
  return (
    <Link
      href="/?compose=post"
      aria-label="Publicar"
      className={cn(
        "flex items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground transition-[background-color,scale] duration-150 outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]",
        className,
      )}
    >
      <PenLine className={cn("size-6", iconClassName)} />
      <span className={labelClassName}>Publicar</span>
    </Link>
  );
}
