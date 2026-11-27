"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";

const MAXIMUM_NAME_LENGTH = 120;
const MAXIMUM_JOB_TITLE_LENGTH = 120;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const INSUFFICIENT_PRIVILEGE_ERROR_CODE = "42501";

function readOptionalText(formData: FormData, fieldName: string) {
  const value = String(formData.get(fieldName) ?? "").trim();
  return value || null;
}

function readOptionalDate(formData: FormData, fieldName: string) {
  const value = readOptionalText(formData, fieldName);
  return value && DATE_PATTERN.test(value) ? value : null;
}

export async function updateTeamMember(
  teamMemberId: string,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const fullName = readOptionalText(formData, "fullName");
  const jobTitle = readOptionalText(formData, "jobTitle");
  const role = formData.get("role");

  if (!fullName) {
    return { errorMessage: "Informe o nome completo." };
  }

  if (fullName.length > MAXIMUM_NAME_LENGTH || (jobTitle?.length ?? 0) > MAXIMUM_JOB_TITLE_LENGTH) {
    return { errorMessage: `Nome e cargo podem ter no máximo ${MAXIMUM_NAME_LENGTH} caracteres.` };
  }

  if (role !== "member" && role !== "admin") {
    return { errorMessage: "Escolha uma permissão válida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_profile_as_admin", {
    target_profile_id: teamMemberId,
    new_full_name: fullName,
    new_job_title: jobTitle,
    new_birth_date: readOptionalDate(formData, "birthDate"),
    new_hire_date: readOptionalDate(formData, "hireDate"),
    new_role: role,
  });

  if (error?.code === INSUFFICIENT_PRIVILEGE_ERROR_CODE) {
    return { errorMessage: "Só o RH pode editar os dados da equipe." };
  }

  if (error?.message.includes("own admin role")) {
    return { errorMessage: "Você não pode tirar a sua própria permissão de RH." };
  }

  if (error) {
    console.error(`Failed to update team member ${teamMemberId}`, error);
    return { errorMessage: "Não foi possível salvar. Tente novamente." };
  }

  refresh();
  return null;
}
