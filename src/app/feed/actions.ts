"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { isPraiseValue } from "@/lib/praise";
import { isReactionKind } from "@/lib/reactions";
import { createClient } from "@/lib/supabase/server";

const MAXIMUM_POST_LENGTH = 2000;
const MAXIMUM_COMMENT_LENGTH = 1000;

export type PraiseInput = {
  recipientId: string;
  value: string;
};

const CHECK_VIOLATION_ERROR_CODE = "23514";

export async function createPost(rawBody: string, praise?: PraiseInput): Promise<FormState> {
  const body = rawBody.trim();

  if (!body) {
    return { errorMessage: praise ? "Escreva por que você está elogiando." : "Escreva algo antes de publicar." };
  }

  if (body.length > MAXIMUM_POST_LENGTH) {
    return { errorMessage: `A publicação pode ter no máximo ${MAXIMUM_POST_LENGTH} caracteres.` };
  }

  if (praise && !praise.recipientId) {
    return { errorMessage: "Escolha quem você quer elogiar." };
  }

  if (praise && !isPraiseValue(praise.value)) {
    return { errorMessage: "Escolha um dos valores da Uchôa para o elogio." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("posts")
    .insert(
      praise
        ? { body, kind: "praise", praised_user_id: praise.recipientId, praise_value: praise.value }
        : { body },
    );

  if (error?.code === CHECK_VIOLATION_ERROR_CODE && error.message.includes("posts_no_self_praise_check")) {
    return { errorMessage: "Você não pode elogiar a si mesmo." };
  }

  if (error) {
    console.error("Failed to create post", error);
    return { errorMessage: "Não foi possível publicar agora. Tente novamente." };
  }

  refresh();
  return null;
}

export async function deletePost(postId: string): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", postId);

  if (error) {
    console.error(`Failed to delete post ${postId}`, error);
    return { errorMessage: "Não foi possível excluir a publicação. Tente novamente." };
  }

  refresh();
  return null;
}

export async function toggleReaction(postId: string, kind: string, shouldReact: boolean): Promise<FormState> {
  if (!isReactionKind(kind)) {
    return { errorMessage: "Reação inválida." };
  }

  const supabase = await createClient();
  // RLS only lets people delete their own reactions, so matching by post and kind is enough.
  const { error } = shouldReact
    ? await supabase.from("post_reactions").insert({ post_id: postId, kind })
    : await supabase.from("post_reactions").delete().match({ post_id: postId, kind });

  // A duplicate means the reaction is already saved (e.g. a double click), which is the desired state.
  const isDuplicateReaction = error?.code === "23505";

  if (error && !isDuplicateReaction) {
    console.error(`Failed to update reaction ${kind} on post ${postId}`, error);
    return { errorMessage: "Não foi possível registrar sua reação. Tente novamente." };
  }

  refresh();
  return null;
}

export async function addComment(postId: string, rawBody: string): Promise<FormState> {
  const body = rawBody.trim();

  if (!body) {
    return { errorMessage: "Escreva um comentário antes de enviar." };
  }

  if (body.length > MAXIMUM_COMMENT_LENGTH) {
    return { errorMessage: `O comentário pode ter no máximo ${MAXIMUM_COMMENT_LENGTH} caracteres.` };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("comments").insert({ post_id: postId, body });

  if (error) {
    console.error(`Failed to add comment to post ${postId}`, error);
    return { errorMessage: "Não foi possível comentar agora. Tente novamente." };
  }

  refresh();
  return null;
}
