"use server";

import { redirect } from "next/navigation";
import { MAXIMUM_NAME_LENGTH } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type FormState = { errorMessage: string } | null;

const MINIMUM_PASSWORD_LENGTH = 8;

export async function signIn(_previousState: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { errorMessage: "Informe seu e-mail e sua senha." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error?.code === "invalid_credentials") {
    return { errorMessage: "E-mail ou senha incorretos." };
  }

  if (error) {
    console.error("Failed to sign in", error);
    return { errorMessage: "Não foi possível entrar agora. Tente novamente." };
  }

  redirect("/");
}

export async function completeWelcome(_previousState: FormState, formData: FormData): Promise<FormState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName) {
    return { errorMessage: "Informe seu nome." };
  }

  if (fullName.length > MAXIMUM_NAME_LENGTH) {
    return { errorMessage: `O nome pode ter no máximo ${MAXIMUM_NAME_LENGTH} caracteres.` };
  }

  if (password.length < MINIMUM_PASSWORD_LENGTH) {
    return { errorMessage: `A senha precisa ter pelo menos ${MINIMUM_PASSWORD_LENGTH} caracteres.` };
  }

  const supabase = await createClient();
  const { data: claimsResult } = await supabase.auth.getClaims();
  const userId = claimsResult?.claims.sub;

  if (!userId) {
    redirect("/login");
  }

  const { error: passwordError } = await supabase.auth.updateUser({ password });

  if (passwordError) {
    console.error("Failed to set password", passwordError);
    return { errorMessage: "Não foi possível salvar sua senha. Tente novamente." };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", userId);

  if (profileError) {
    console.error("Failed to save profile name", profileError);
    return { errorMessage: "Sua senha foi salva, mas não conseguimos salvar seu nome. Tente novamente." };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Failed to sign out", error);
  }

  redirect("/login");
}
