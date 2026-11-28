"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { isMoodValue } from "@/lib/mood";
import { createClient } from "@/lib/supabase/server";

export async function saveMoodCheckin(mood: number): Promise<FormState> {
  if (!isMoodValue(mood)) {
    return { errorMessage: "Escolha como você está hoje." };
  }

  const supabase = await createClient();
  // The person and the day come from the database defaults, so a second answer today replaces the first.
  const { error } = await supabase.from("mood_checkins").upsert({ mood }, { onConflict: "user_id,checkin_date" });

  if (error) {
    console.error("Failed to save the mood check-in", error);
    return { errorMessage: "Não foi possível salvar sua resposta. Tente novamente." };
  }

  refresh();
  return null;
}
