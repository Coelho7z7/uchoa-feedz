"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type AnimatedCountProps = {
  value: number;
};

export function AnimatedCount({ value }: AnimatedCountProps) {
  const [previousValue, setPreviousValue] = useState(value);
  const [changeDirection, setChangeDirection] = useState<"up" | "down" | null>(null);

  if (value !== previousValue) {
    setChangeDirection(value > previousValue ? "up" : "down");
    setPreviousValue(value);
  }

  return (
    <span className="inline-flex overflow-hidden">
      <span
        key={value}
        className={cn(
          changeDirection &&
            "animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          changeDirection === "up" && "motion-safe:slide-in-from-bottom-3",
          changeDirection === "down" && "motion-safe:slide-in-from-top-3",
        )}
      >
        {value}
      </span>
    </span>
  );
}
