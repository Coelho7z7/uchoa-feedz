"use server";

import { redirect } from "next/navigation";
import {
  cleanFullName,
  hasCompletedWelcome,
  INVALID_NAME_MESSAGE,
  isValidFullName,
  MAXIMUM_NAME_LENGTH,
  TAKEN_NAME_MESSAGE,
} from "@/lib/auth";
import { isOverSignInLimit, SIGN_IN_LIMIT_MESSAGE } from "@/lib/sign-in-limit";
import { createClient } from "@/lib/supabase/server";

export type FormState = { errorMessage: string } | null;

const MINIMUM_PASSWORD_LENGTH = 8;
const UNIQUE_VIOLATION_ERROR_CODE = "23505";
const CHECK_VIOLATION_ERROR_CODE = "23514";

export async function signIn(_previousState: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { errorMessage: "Informe seu e-mail e sua senha." };
  }

  if (await isOverSignInLimit("sign-in", email)) {
    return { errorMessage: SIGN_IN_LIMIT_MESSAGE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error?.code === "invalid_credentials") {
    return { errorMessage: "E-mail ou senha incorretos." };
  }

  if (error?.code === "user_banned") {
    return { errorMessage: "Seu acesso ao Uchôa Feedz foi bloqueado. Se achar que é um engano, fale com o RH." };
  }

  if (error) {
    console.error("Failed to sign in", error);
    return { errorMessage: "Não foi possível entrar agora. Tente novamente." };
  }

  redirect("/");
}

export async function completeWelcome(_previousState: FormState, formData: FormData): Promise<FormState> {
  const fullName = cleanFullName(String(formData.get("fullName") ?? ""));
  const password = String(formData.get("password") ?? "");

  if (!fullName) {
    return { errorMessage: "Informe seu nome." };
  }

  if (fullName.length > MAXIMUM_NAME_LENGTH) {
    return { errorMessage: `O nome pode ter no máximo ${MAXIMUM_NAME_LENGTH} caracteres.` };
  }

  if (!isValidFullName(fullName)) {
    return { errorMessage: INVALID_NAME_MESSAGE };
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

  if (await hasCompletedWelcome()) {
    redirect("/");
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", userId);

  if (profileError?.code === UNIQUE_VIOLATION_ERROR_CODE) {
    return { errorMessage: TAKEN_NAME_MESSAGE };
  }

  if (profileError?.code === CHECK_VIOLATION_ERROR_CODE) {
    return { errorMessage: INVALID_NAME_MESSAGE };
  }

  if (profileError) {
    console.error("Failed to save profile name", profileError);
    return { errorMessage: "Não foi possível salvar seu nome. Tente novamente." };
  }

  const { error: passwordError } = await supabase.auth.updateUser({ password });

  if (passwordError?.code === "same_password") {
    return { errorMessage: "Escolha uma senha diferente da atual." };
  }

  if (passwordError?.code === "weak_password") {
    return { errorMessage: "Essa senha é fácil de adivinhar. Escolha outra." };
  }

  if (passwordError) {
    console.error("Failed to set password", passwordError);
    return { errorMessage: "Não foi possível salvar sua senha. Tente novamente." };
  }

  const { error: welcomeError } = await supabase.rpc("complete_welcome");
  if (welcomeError) {
    console.error(`Failed to mark the welcome of user ${userId} as completed`, welcomeError);
  }

  redirect("/");
}

export type PasswordResetRequestState = { status: "sent" } | { status: "error"; errorMessage: string } | null;

export async function requestPasswordReset(
  _previousState: PasswordResetRequestState,
  formData: FormData,
): Promise<PasswordResetRequestState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { status: "error", errorMessage: "Informe seu e-mail." };
  }

  if (await isOverSignInLimit("password-reset", email)) {
    return { status: "error", errorMessage: SIGN_IN_LIMIT_MESSAGE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email);

  if (error?.code === "over_email_send_rate_limit") {
    return { status: "error", errorMessage: "Muitos pedidos seguidos. Aguarde alguns minutos e tente de novo." };
  }

  if (error) {
    console.error("Failed to send the password reset e-mail", error);
    return { status: "error", errorMessage: "Não foi possível enviar o e-mail agora. Tente novamente." };
  }

  // The answer is the same whether or not the e-mail has an account, so nobody can probe who works here.
  return { status: "sent" };
}

export async function resetPassword(_previousState: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");

  if (password.length < MINIMUM_PASSWORD_LENGTH) {
    return { errorMessage: `A senha precisa ter pelo menos ${MINIMUM_PASSWORD_LENGTH} caracteres.` };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error?.code === "same_password") {
    return { errorMessage: "Escolha uma senha diferente da anterior." };
  }

  if (error?.code === "session_not_found" || error?.code === "session_expired") {
    redirect("/login?error=invalid_link");
  }

  if (error) {
    console.error("Failed to reset password", error);
    return { errorMessage: "Não foi possível salvar sua nova senha. Tente novamente." };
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
