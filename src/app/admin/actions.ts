"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import {
  cleanFullName,
  getCurrentUserId,
  INVALID_NAME_MESSAGE,
  isValidFullName,
  MAXIMUM_NAME_LENGTH,
  TAKEN_NAME_MESSAGE,
} from "@/lib/auth";
import { isDepartment } from "@/lib/departments";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MAXIMUM_JOB_TITLE_LENGTH = 120;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSUFFICIENT_PRIVILEGE_ERROR_CODE = "42501";
const UNIQUE_VIOLATION_ERROR_CODE = "23505";
const CHECK_VIOLATION_ERROR_CODE = "23514";

const INVITE_ERROR_MESSAGES: Record<string, string> = {
  email_exists: "Já existe uma conta com esse e-mail.",
  over_email_send_rate_limit: "O limite de e-mails por hora foi atingido. Tente de novo mais tarde.",
  email_address_not_authorized:
    "O servidor de e-mail padrão do Supabase só envia para a equipe do projeto. Configure um SMTP próprio para convidar.",
};

export type InviteFormState = { status: "success" | "error"; message: string } | null;

function readOptionalText(formData: FormData, fieldName: string) {
  const value = String(formData.get(fieldName) ?? "").trim();
  return value || null;
}

function isValidDate(value: string) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().startsWith(value);
}

export async function updateTeamMember(
  teamMemberId: string,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const fullName = cleanFullName(String(formData.get("fullName") ?? ""));
  const jobTitle = readOptionalText(formData, "jobTitle");
  const department = readOptionalText(formData, "department");
  const birthDate = readOptionalText(formData, "birthDate");
  const hireDate = readOptionalText(formData, "hireDate");
  const role = formData.get("role");

  if (!fullName) {
    return { errorMessage: "Informe o nome completo." };
  }

  if (fullName.length > MAXIMUM_NAME_LENGTH || (jobTitle?.length ?? 0) > MAXIMUM_JOB_TITLE_LENGTH) {
    return { errorMessage: `Nome e cargo podem ter no máximo ${MAXIMUM_NAME_LENGTH} caracteres.` };
  }

  if (!isValidFullName(fullName)) {
    return { errorMessage: INVALID_NAME_MESSAGE };
  }

  if (department && !isDepartment(department)) {
    return { errorMessage: "Escolha um setor da lista." };
  }

  if ((birthDate && !isValidDate(birthDate)) || (hireDate && !isValidDate(hireDate))) {
    return { errorMessage: "Informe datas válidas ou deixe o campo vazio." };
  }

  if (role !== "member" && role !== "admin") {
    return { errorMessage: "Escolha uma permissão válida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_profile_as_admin", {
    target_profile_id: teamMemberId,
    new_full_name: fullName,
    new_job_title: jobTitle,
    new_department: department,
    new_birth_date: birthDate,
    new_hire_date: hireDate,
    new_role: role,
  });

  if (error?.code === INSUFFICIENT_PRIVILEGE_ERROR_CODE) {
    return { errorMessage: "Só o RH pode editar os dados da equipe." };
  }

  // The database only checks names people choose for themselves, so these come from HR editing their own row.
  if (error?.code === UNIQUE_VIOLATION_ERROR_CODE) {
    return { errorMessage: TAKEN_NAME_MESSAGE };
  }

  if (error?.code === CHECK_VIOLATION_ERROR_CODE && error.message.includes("name may only use")) {
    return { errorMessage: INVALID_NAME_MESSAGE };
  }

  if (error?.message.includes("own admin role")) {
    return { errorMessage: "Você não pode tirar a sua própria permissão de RH." };
  }

  if (error) {
    console.error("Failed to update team member", teamMemberId, error);
    return { errorMessage: "Não foi possível salvar. Tente novamente." };
  }

  refresh();
  return null;
}

export async function setTeamMemberAccess(teamMemberId: string, hasAccess: boolean): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_access_as_admin", {
    target_profile_id: teamMemberId,
    has_access: hasAccess,
  });

  if (error?.code === INSUFFICIENT_PRIVILEGE_ERROR_CODE) {
    return { errorMessage: "Só o RH pode liberar ou bloquear o acesso." };
  }

  if (error?.message.includes("own access")) {
    return { errorMessage: "Você não pode bloquear o seu próprio acesso." };
  }

  if (error) {
    console.error("Failed to change the access of team member", teamMemberId, error);
    return { errorMessage: "Não foi possível alterar o acesso. Tente novamente." };
  }

  refresh();
  return null;
}

export async function invitePerson(_previousState: InviteFormState, formData: FormData): Promise<InviteFormState> {
  // The invite uses the secret key, which skips the database's own checks, so this is the only guard. is_admin()
  // also refuses HR people whose access was turned off while their last session token is still valid.
  const supabase = await createClient();
  const { data: isAdmin, error: adminCheckError } = await supabase.rpc("is_admin");

  if (adminCheckError) {
    console.error("Failed to check whether the current user can invite", adminCheckError);
    return { status: "error", message: "Não foi possível enviar o convite. Tente novamente." };
  }

  if (!isAdmin) {
    return { status: "error", message: "Só o RH pode convidar pessoas." };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const fullName = cleanFullName(String(formData.get("fullName") ?? ""));

  if (!EMAIL_PATTERN.test(email)) {
    return { status: "error", message: "Informe um e-mail válido." };
  }

  if (fullName && fullName.length > MAXIMUM_NAME_LENGTH) {
    return { status: "error", message: `O nome pode ter no máximo ${MAXIMUM_NAME_LENGTH} caracteres.` };
  }

  if (fullName && !isValidFullName(fullName)) {
    return { status: "error", message: INVALID_NAME_MESSAGE };
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return { status: "error", message: "Os convites por aqui ainda não foram configurados. Convide pelo painel do Supabase." };
  }

  const { data: invited, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: fullName ? { full_name: fullName } : undefined,
  });

  if (error) {
    const knownErrorMessage = error.code ? INVITE_ERROR_MESSAGES[error.code] : undefined;
    if (!knownErrorMessage) {
      console.error("Failed to invite", email, error);
    }
    return { status: "error", message: knownErrorMessage ?? "Não foi possível enviar o convite. Tente novamente." };
  }

  // The secret key skips the database triggers that record the other HR actions, so the invite is recorded here.
  const { error: auditError } = await adminClient.from("hr_audit_log").insert({
    actor_id: await getCurrentUserId(),
    action: "person_invited",
    target_profile_id: invited.user.id,
    details: { email },
  });
  if (auditError) {
    console.error(`Failed to record the invite of ${email} in the HR audit log`, auditError);
  }

  refresh();
  return { status: "success", message: `Convite enviado para ${email}.` };
}
