import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  labelClassName?: string;
};

export function BrandLogo({ className, labelClassName }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", className)}>
      <Image src="/uchoa-logo.jpg" alt="" width={32} height={32} className="size-8 rounded-lg dark:ring-1 dark:ring-white/20" priority />
      <span className={labelClassName}>Uchôa Feedz</span>
    </span>
  );
}
