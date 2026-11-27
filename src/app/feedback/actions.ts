"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { isFeedbackKind, MAXIMUM_FEEDBACK_LENGTH } from "@/lib/feedback";
import { createClient } from "@/lib/supabase/server";

const CHECK_VIOLATION_ERROR_CODE = "23514";

export async function sendFeedback(recipientId: string, kind: string, rawBody: string): Promise<FormState> {
  const body = rawBody.trim();

  if (!recipientId) {
    return { errorMessage: "Escolha para quem é o feedback." };
  }

  if (!isFeedbackKind(kind)) {
    return { errorMessage: "Escolha se é um reconhecimento ou uma sugestão." };
  }

  if (!body) {
    return { errorMessage: "Escreva o feedback antes de enviar." };
  }

  if (body.length > MAXIMUM_FEEDBACK_LENGTH) {
    return { errorMessage: `O feedback pode ter no máximo ${MAXIMUM_FEEDBACK_LENGTH} caracteres.` };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("feedbacks").insert({ recipient_id: recipientId, kind, body });

  if (error?.code === CHECK_VIOLATION_ERROR_CODE) {
    return { errorMessage: "Você não pode enviar um feedback para si mesmo." };
  }

  if (error) {
    console.error(`Failed to send feedback to ${recipientId}`, error);
    return { errorMessage: "Não foi possível enviar o feedback. Tente novamente." };
  }

  refresh();
  return null;
}
