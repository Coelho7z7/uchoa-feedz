"use client";

import { useEffect, useRef } from "react";
import { burstConfetti, getConfettiOrigin } from "@/components/confetti";

const SHOWN_STORAGE_KEY_PREFIX = "uchoa-feedz:celebration-confetti:";

type TodayConfettiProps = {
  date: string;
};

// Bursts once per day in each browser, so a celebration stays special instead of repeating on every visit.
export function TodayConfetti({ date }: TodayConfettiProps) {
  const anchorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Phones hide the side column that holds the card; the burst waits for a screen that shows it.
    const celebrationsCard = anchorRef.current?.parentElement;
    if (!celebrationsCard || celebrationsCard.getClientRects().length === 0) {
      return;
    }

    const storageKey = `${SHOWN_STORAGE_KEY_PREFIX}${date}`;
    try {
      if (window.localStorage.getItem(storageKey)) {
        return;
      }
      window.localStorage.setItem(storageKey, "shown");
    } catch (error) {
      console.warn("Could not remember that the celebration confetti was shown", error);
    }

    void burstConfetti(getConfettiOrigin(celebrationsCard));
  }, [date]);

  return <span ref={anchorRef} hidden />;
}
