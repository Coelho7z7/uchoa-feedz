"use server";

import { redirect } from "next/navigation";
import { getProfileWithoutSecondFactorCheck, isHrWithoutSecondFactor } from "@/lib/auth";
import { isOverSignInLimit, SIGN_IN_LIMIT_MESSAGE } from "@/lib/sign-in-limit";
import { createClient } from "@/lib/supabase/server";

export type SecondFactorSetupState =
  | { status: "ready"; qrCode: string; secret: string }
  | { status: "error"; errorMessage: string }
  | null;

export type SecondFactorCodeState = { errorMessage: string } | null;

const SETUP_FAILED_MESSAGE = "Não foi possível gerar o QR code agora. Tente novamente.";
const CODE_PATTERN = /^\d{6}$/;

export async function startSecondFactorSetup(): Promise<SecondFactorSetupState> {
  if (!(await isHrWithoutSecondFactor())) {
    redirect("/");
  }

  const supabase = await createClient();
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();

  if (listError) {
    console.error("Failed to list the second factors before the setup", listError);
    return { status: "error", errorMessage: SETUP_FAILED_MESSAGE };
  }

  if (factors.totp.length > 0) {
    redirect("/mfa");
  }

  // A setup abandoned halfway leaves an unverified factor, and Supabase refuses another one with the same name.
  for (const unverifiedFactor of factors.all.filter((factor) => factor.status === "unverified")) {
    const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: unverifiedFactor.id });

    if (unenrollError) {
      console.error(`Failed to remove the unverified factor ${unverifiedFactor.id}`, unenrollError);
      return { status: "error", errorMessage: SETUP_FAILED_MESSAGE };
    }
  }

  const { data: enrolledFactor, error: enrollError } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Uchôa Feedz",
  });

  if (enrollError) {
    console.error("Failed to start the authenticator app setup", enrollError);
    return { status: "error", errorMessage: SETUP_FAILED_MESSAGE };
  }

  return { status: "ready", qrCode: enrolledFactor.totp.qr_code, secret: enrolledFactor.totp.secret };
}

export async function verifySecondFactorCode(
  _previousState: SecondFactorCodeState,
  formData: FormData,
): Promise<SecondFactorCodeState> {
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");

  if (!CODE_PATTERN.test(code)) {
    return { errorMessage: "Digite os 6 números que aparecem no app autenticador." };
  }

  const profile = await getProfileWithoutSecondFactorCheck();

  if (await isOverSignInLimit("second-factor", profile.email)) {
    return { errorMessage: SIGN_IN_LIMIT_MESSAGE };
  }

  const supabase = await createClient();
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();

  if (listError) {
    console.error(`Failed to list the second factors of user ${profile.id}`, listError);
    return { errorMessage: "Não foi possível confirmar o código agora. Tente novamente." };
  }

  // A verified app is the one to check; without one, the code finishes the setup in progress.
  const factor =
    factors.totp[0] ?? factors.all.find((candidate) => candidate.factor_type === "totp" && candidate.status === "unverified");

  if (!factor) {
    return { errorMessage: "Conecte o app autenticador antes de digitar o código." };
  }

  const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });

  if (verifyError?.code === "mfa_verification_failed") {
    return { errorMessage: "Código incorreto ou expirado. Confira o app e tente de novo." };
  }

  if (verifyError) {
    console.error(`Failed to verify the second factor of user ${profile.id}`, verifyError);
    return { errorMessage: "Não foi possível confirmar o código agora. Tente novamente." };
  }

  redirect("/");
}
