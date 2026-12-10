import { redirect } from "next/navigation";
import { cache } from "react";
import type { Department } from "@/lib/departments";
import { createClient } from "@/lib/supabase/server";
import { toVisibleText } from "@/lib/visible-text";

// The database checks the same limit on profiles.full_name.
export const MAXIMUM_NAME_LENGTH = 120;

// Latin letters only, so a name can't borrow look-alike letters from other alphabets to pass as a colleague's.
// The database applies the same rule when people choose their own name.
const FULL_NAME_PATTERN = /^[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ'’ .-]+$/;
const FULL_NAME_LETTER = /[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]/;

export const INVALID_NAME_MESSAGE = "Use só letras, espaços, hífen e apóstrofo no nome.";
export const TAKEN_NAME_MESSAGE = "Já existe alguém com esse nome. Inclua um sobrenome para diferenciar.";

export function cleanFullName(fullName: string) {
  return toVisibleText(fullName);
}

export function isValidFullName(fullName: string) {
  return FULL_NAME_PATTERN.test(fullName) && FULL_NAME_LETTER.test(fullName);
}

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  department: Department | null;
  avatar_url: string | null;
  role: "member" | "admin";
};

const getCurrentClaims = cache(async () => {
  const supabase = await createClient();
  const { data: claimsResult } = await supabase.auth.getClaims();
  const claims = claimsResult?.claims;

  if (!claims?.sub) {
    redirect("/login");
  }

  return claims;
});

export const getCurrentUserId = cache(async (): Promise<string> => (await getCurrentClaims()).sub);

export const getCurrentProfile = cache(async (): Promise<Profile> => {
  if (await isHrWithoutSecondFactor()) {
    redirect("/mfa");
  }

  return getProfileWithoutSecondFactorCheck();
});

// The database only grants HR powers to sessions that also passed the authenticator app's code (aal2).
export async function isHrWithoutSecondFactor() {
  const [profile, claims] = await Promise.all([getProfileWithoutSecondFactorCheck(), getCurrentClaims()]);
  return profile.role === "admin" && claims.aal !== "aal2";
}

export const getProfileWithoutSecondFactorCheck = cache(async (): Promise<Profile> => {
  const [supabase, userId] = await Promise.all([createClient(), getCurrentUserId()]);
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, job_title, department, avatar_url, role")
    .eq("id", userId)
    .single<Profile>();

  if (error) {
    throw new Error(`Failed to load profile for user ${userId}: ${error.message}`);
  }

  return profile;
});

export async function hasCompletedWelcome() {
  const [supabase, userId] = await Promise.all([createClient(), getCurrentUserId()]);
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("welcomed_at")
    .eq("id", userId)
    .single<{ welcomed_at: string | null }>();

  if (error) {
    throw new Error(`Failed to check whether user ${userId} completed the welcome: ${error.message}`);
  }

  return profile.welcomed_at !== null;
}
