import { redirect } from "next/navigation";
import { cache } from "react";
import type { Department } from "@/lib/departments";
import { createClient } from "@/lib/supabase/server";

// The database checks the same limit on profiles.full_name.
export const MAXIMUM_NAME_LENGTH = 120;

// Zero-width characters would let a name look empty, so they are dropped before saving (the database refuses them too).
export function cleanFullName(fullName: string) {
  return fullName.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "").trim();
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

export const getCurrentUserId = cache(async (): Promise<string> => {
  const supabase = await createClient();
  const { data: claimsResult } = await supabase.auth.getClaims();
  const userId = claimsResult?.claims.sub;

  if (!userId) {
    redirect("/login");
  }

  return userId;
});

export const getCurrentProfile = cache(async (): Promise<Profile> => {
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
