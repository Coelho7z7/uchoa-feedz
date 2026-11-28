"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type IconInputProps = ComponentProps<typeof Input> & {
  icon: LucideIcon;
};

export function IconInput({ icon: Icon, className, ...props }: IconInputProps) {
  return (
    <div className="relative">
      <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input className={cn("h-11 bg-background pl-10 shadow-xs", className)} {...props} />
    </div>
  );
}

export function PasswordInput(props: Omit<IconInputProps, "type">) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const VisibilityIcon = isPasswordVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <IconInput type={isPasswordVisible ? "text" : "password"} className="pr-11" {...props} />
      <button
        type="button"
        onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
        aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={isPasswordVisible}
        className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <VisibilityIcon className="size-4" />
      </button>
    </div>
  );
}
