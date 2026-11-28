"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { AVATARS_BUCKET } from "@/lib/avatars";
import { createClient } from "@/lib/supabase/server";

export async function updateAvatar(avatarPath: string): Promise<FormState> {
  const supabase = await createClient();
  const { data: claimsResult } = await supabase.auth.getClaims();
  const userId = claimsResult?.claims.sub;

  if (!userId) {
    return { errorMessage: "Sua sessão expirou. Entre de novo para trocar a foto." };
  }

  const { data: currentProfile, error: profileError } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", userId)
    .single<{ avatar_url: string | null }>();

  if (profileError) {
    console.error(`Failed to load the current avatar of user ${userId}`, profileError);
    return { errorMessage: "Não foi possível salvar a foto. Tente novamente." };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(AVATARS_BUCKET).getPublicUrl(avatarPath);
  const { error: updateError } = await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", userId);

  if (updateError) {
    console.error(`Failed to save the avatar of user ${userId}`, updateError);
    return { errorMessage: "Não foi possível salvar a foto. Tente novamente." };
  }

  const previousAvatarPath = currentProfile.avatar_url?.split(`/object/public/${AVATARS_BUCKET}/`)[1];
  if (previousAvatarPath) {
    const { error: storageError } = await supabase.storage.from(AVATARS_BUCKET).remove([previousAvatarPath]);
    if (storageError) {
      console.error(`The new avatar of user ${userId} was saved but the old file could not be removed`, storageError);
    }
  }

  refresh();
  return null;
}
