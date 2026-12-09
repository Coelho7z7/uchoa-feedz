"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/app/auth/actions";
import { isDepartment } from "@/lib/departments";
import type { PostKind } from "@/lib/feed";
import { findMentions, MAXIMUM_MENTIONS, type MentionablePerson } from "@/lib/mentions";
import { MAXIMUM_POLL_OPTION_LENGTH, MAXIMUM_POLL_OPTIONS, MINIMUM_POLL_OPTIONS } from "@/lib/polls";
import {
  hasPostImageSignature,
  POST_IMAGES_BUCKET,
  SIGNATURE_LENGTH_IN_BYTES,
  UNSUPPORTED_IMAGE_MESSAGE,
} from "@/lib/post-images";
import { isPraiseValue } from "@/lib/praise";
import { isRateLimitError, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { isReactionKind } from "@/lib/reactions";
import { createClient } from "@/lib/supabase/server";
import { toVisibleText, trimToVisibleText } from "@/lib/visible-text";

const MAXIMUM_POST_LENGTH = 2000;
const MAXIMUM_COMMENT_LENGTH = 1000;

export type PraiseTarget = { kind: "person"; personId: string } | { kind: "department"; department: string };

export type NewPostDetails =
  | { kind: "post" }
  | { kind: "praise"; target: PraiseTarget; value: string }
  | { kind: "announcement" };

const CHECK_VIOLATION_ERROR_CODE = "23514";
const FOREIGN_KEY_VIOLATION_ERROR_CODE = "23503";
const ROW_LEVEL_SECURITY_ERROR_CODE = "42501";

// The refresh takes a post deleted while the page was open off the screen, along with any message shown inside it,
// so "isPostDeleted" tells the screen to announce it elsewhere.
export type PostActionState = { errorMessage: string; isPostDeleted?: true } | null;

function reportDeletedPost(): PostActionState {
  refresh();
  return { errorMessage: "Essa publicação foi excluída.", isPostDeleted: true };
}

type MentionLookup = { mentionedUserIds: string[] } | { errorMessage: string };

async function lookUpMentions(body: string): Promise<MentionLookup> {
  if (!body.includes("@")) {
    return { mentionedUserIds: [] };
  }

  const supabase = await createClient();
  const { data: people, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .is("deactivated_at", null)
    .overrideTypes<MentionablePerson[], { merge: false }>();

  if (error) {
    console.error("Failed to load people to find mentions", error);
    return { errorMessage: "Não foi possível identificar as menções. Tente novamente." };
  }

  const mentionedUserIds = [...new Set(findMentions(body, people).map(({ person }) => person.id))];
  if (mentionedUserIds.length > MAXIMUM_MENTIONS) {
    return { errorMessage: `Você pode mencionar no máximo ${MAXIMUM_MENTIONS} pessoas.` };
  }

  return { mentionedUserIds };
}

const IMAGE_CHECK_URL_LIFETIME_IN_SECONDS = 60;

// Storage only checks the type the uploader declares, and the browser check can be skipped by calling the API
// directly, so the photo's leading bytes are checked here before it is shown to everyone.
async function describeUploadedImageProblem(imagePath: string): Promise<string | null> {
  const supabase = await createClient();
  const { data: signedImage, error: signError } = await supabase.storage
    .from(POST_IMAGES_BUCKET)
    .createSignedUrl(imagePath, IMAGE_CHECK_URL_LIFETIME_IN_SECONDS);

  if (signError) {
    console.error("Failed to find the uploaded post image", imagePath, signError);
    return "Não foi possível encontrar a foto. Envie de novo.";
  }

  try {
    const imageResponse = await fetch(signedImage.signedUrl, {
      headers: { Range: `bytes=0-${SIGNATURE_LENGTH_IN_BYTES - 1}` },
    });

    if (!imageResponse.ok) {
      console.error("Failed to read the uploaded post image", imagePath, imageResponse.status);
      return "Não foi possível encontrar a foto. Envie de novo.";
    }

    const leadingBytes = new Uint8Array(await imageResponse.arrayBuffer()).slice(0, SIGNATURE_LENGTH_IN_BYTES);
    return hasPostImageSignature(leadingBytes) ? null : UNSUPPORTED_IMAGE_MESSAGE;
  } catch (error) {
    console.error("Failed to download the uploaded post image", imagePath, error);
    return "Não foi possível verificar a foto. Tente novamente.";
  }
}

type NewPostRow = {
  body: string;
  kind?: PostKind;
  praised_user_id?: string;
  praised_department?: string;
  praise_value?: string;
  is_pinned?: boolean;
  image_path?: string | null;
};

function buildPostRow(body: string, postDetails: NewPostDetails): NewPostRow {
  switch (postDetails.kind) {
    case "praise":
      return {
        body,
        kind: "praise",
        praise_value: postDetails.value,
        ...(postDetails.target.kind === "person"
          ? { praised_user_id: postDetails.target.personId }
          : { praised_department: postDetails.target.department }),
      };
    case "announcement":
      return { body, kind: "announcement", is_pinned: true };
    case "post":
      return { body };
  }
}

export async function createPost(
  rawBody: string,
  postDetails: NewPostDetails,
  imagePath: string | null = null,
): Promise<FormState> {
  const body = trimToVisibleText(rawBody);
  const isPraise = postDetails.kind === "praise";
  const isPhotoOnlyPost = postDetails.kind === "post" && imagePath !== null;

  if (!body && !isPhotoOnlyPost) {
    return { errorMessage: isPraise ? "Escreva por que você está elogiando." : "Escreva algo antes de publicar." };
  }

  if (body.length > MAXIMUM_POST_LENGTH) {
    return { errorMessage: `A publicação pode ter no máximo ${MAXIMUM_POST_LENGTH} caracteres.` };
  }

  if (isPraise && postDetails.target.kind === "person" && !postDetails.target.personId) {
    return { errorMessage: "Escolha quem você quer elogiar." };
  }

  if (isPraise && postDetails.target.kind === "department" && !isDepartment(postDetails.target.department)) {
    return { errorMessage: "Escolha o setor que você quer elogiar." };
  }

  if (isPraise && !isPraiseValue(postDetails.value)) {
    return { errorMessage: "Escolha um dos valores da Uchôa para o elogio." };
  }

  const imageProblem = imagePath ? await describeUploadedImageProblem(imagePath) : null;
  if (imageProblem) {
    return { errorMessage: imageProblem };
  }

  const mentionLookup = await lookUpMentions(body);
  if ("errorMessage" in mentionLookup) {
    return mentionLookup;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("posts").insert({
    ...buildPostRow(body, postDetails),
    image_path: imagePath,
    mentioned_user_ids: mentionLookup.mentionedUserIds,
  });

  if (error?.code === CHECK_VIOLATION_ERROR_CODE && error.message.includes("posts_no_self_praise_check")) {
    return { errorMessage: "Você não pode elogiar a si mesmo." };
  }

  if (error?.code === ROW_LEVEL_SECURITY_ERROR_CODE && isPraise && postDetails.target.kind === "department") {
    return { errorMessage: "Você não pode elogiar o seu próprio setor." };
  }

  if (error?.code === ROW_LEVEL_SECURITY_ERROR_CODE && postDetails.kind === "announcement") {
    return { errorMessage: "Só o RH pode publicar comunicados." };
  }

  if (isRateLimitError(error)) {
    return { errorMessage: RATE_LIMIT_MESSAGE };
  }

  if (error) {
    console.error("Failed to create post", error);
    return { errorMessage: "Não foi possível publicar agora. Tente novamente." };
  }

  refresh();
  return null;
}

export async function createPoll(rawQuestion: string, rawOptionLabels: string[]): Promise<FormState> {
  const question = trimToVisibleText(rawQuestion);
  const optionLabels = rawOptionLabels.map(trimToVisibleText).filter(Boolean);

  if (!question) {
    return { errorMessage: "Escreva a pergunta da enquete." };
  }

  if (question.length > MAXIMUM_POST_LENGTH) {
    return { errorMessage: `A pergunta pode ter no máximo ${MAXIMUM_POST_LENGTH} caracteres.` };
  }

  if (optionLabels.length < MINIMUM_POLL_OPTIONS || optionLabels.length > MAXIMUM_POLL_OPTIONS) {
    return { errorMessage: `A enquete precisa de ${MINIMUM_POLL_OPTIONS} a ${MAXIMUM_POLL_OPTIONS} opções.` };
  }

  if (optionLabels.some((optionLabel) => optionLabel.length > MAXIMUM_POLL_OPTION_LENGTH)) {
    return { errorMessage: `Cada opção pode ter no máximo ${MAXIMUM_POLL_OPTION_LENGTH} caracteres.` };
  }

  const distinctLabels = new Set(optionLabels.map((optionLabel) => toVisibleText(optionLabel).toLocaleLowerCase("pt-BR")));
  if (distinctLabels.size !== optionLabels.length) {
    return { errorMessage: "As opções precisam ser diferentes entre si." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_poll", { question, option_labels: optionLabels });

  if (isRateLimitError(error)) {
    return { errorMessage: RATE_LIMIT_MESSAGE };
  }

  if (error) {
    console.error("Failed to create poll", error);
    return { errorMessage: "Não foi possível publicar a enquete. Tente novamente." };
  }

  refresh();
  return null;
}

export async function castPollVote(postId: string, optionId: string | null): Promise<PostActionState> {
  const supabase = await createClient();

  // RLS only lets people change or remove their own vote, so these queries never touch anyone else's.
  if (!optionId) {
    const { error } = await supabase.from("poll_votes").delete().eq("post_id", postId);
    if (error) {
      console.error("Failed to remove the vote on poll", postId, error);
      return { errorMessage: "Não foi possível retirar seu voto. Tente novamente." };
    }
    refresh();
    return null;
  }

  const { data: changedVotes, error: changeError } = await supabase
    .from("poll_votes")
    .update({ option_id: optionId })
    .eq("post_id", postId)
    .select("post_id");

  if (changeError) {
    console.error("Failed to change the vote on poll", postId, changeError);
    return { errorMessage: "Não foi possível registrar seu voto. Tente novamente." };
  }

  if (changedVotes.length === 0) {
    const { error: castError } = await supabase.from("poll_votes").insert({ post_id: postId, option_id: optionId });
    if (castError?.code === FOREIGN_KEY_VIOLATION_ERROR_CODE) {
      return reportDeletedPost();
    }

    if (isRateLimitError(castError)) {
      return { errorMessage: RATE_LIMIT_MESSAGE };
    }

    // A duplicate means another click already saved a vote, which the next refresh will show.
    if (castError && castError.code !== "23505") {
      console.error("Failed to vote on poll", postId, castError);
      return { errorMessage: "Não foi possível registrar seu voto. Tente novamente." };
    }
  }

  refresh();
  return null;
}

export async function deletePost(postId: string): Promise<FormState> {
  const supabase = await createClient();
  const { data: deletedPosts, error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .select("image_path")
    .overrideTypes<{ image_path: string | null }[], { merge: false }>();

  if (error) {
    console.error("Failed to delete post", postId, error);
    return { errorMessage: "Não foi possível excluir a publicação. Tente novamente." };
  }

  // RLS silently skips rows the viewer may not delete, and the post may already be gone.
  if (deletedPosts.length === 0) {
    refresh();
    return { errorMessage: "Essa publicação já foi excluída ou não pode ser excluída por você." };
  }

  const deletedImagePaths = deletedPosts.flatMap((deletedPost) => deletedPost.image_path ?? []);
  if (deletedImagePaths.length > 0) {
    const { error: storageError } = await supabase.storage.from(POST_IMAGES_BUCKET).remove(deletedImagePaths);
    if (storageError) {
      console.error("A post was deleted but its image could not be removed", postId, storageError);
    }
  }

  refresh();
  return null;
}

export async function setPostPinned(postId: string, isPinned: boolean): Promise<FormState> {
  const supabase = await createClient();
  const { data: updatedPosts, error } = await supabase
    .from("posts")
    .update({ is_pinned: isPinned })
    .eq("id", postId)
    .select("id");

  // RLS silently skips other people's posts, and the guard_post_pin trigger refuses the author's own.
  if (error?.code === ROW_LEVEL_SECURITY_ERROR_CODE || updatedPosts?.length === 0) {
    return { errorMessage: "Só o RH pode fixar publicações no topo." };
  }

  if (error) {
    console.error(isPinned ? "Failed to pin post" : "Failed to unpin post", postId, error);
    return { errorMessage: "Não foi possível atualizar a publicação. Tente novamente." };
  }

  refresh();
  return null;
}

export async function toggleReaction(postId: string, kind: string, shouldReact: boolean): Promise<PostActionState> {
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

  if (error?.code === FOREIGN_KEY_VIOLATION_ERROR_CODE) {
    return reportDeletedPost();
  }

  if (isRateLimitError(error)) {
    return { errorMessage: RATE_LIMIT_MESSAGE };
  }

  if (error && !isDuplicateReaction) {
    console.error("Failed to update reaction", { postId, kind }, error);
    return { errorMessage: "Não foi possível registrar sua reação. Tente novamente." };
  }

  refresh();
  return null;
}

export async function deleteComment(commentId: string): Promise<FormState> {
  const supabase = await createClient();
  const { data: deletedComments, error } = await supabase.from("comments").delete().eq("id", commentId).select("id");

  if (error) {
    console.error("Failed to delete comment", commentId, error);
    return { errorMessage: "Não foi possível excluir o comentário. Tente novamente." };
  }

  // RLS silently skips rows the viewer may not delete, so no deleted row means "not allowed".
  if (deletedComments.length === 0) {
    return { errorMessage: "Você só pode excluir os seus próprios comentários." };
  }

  refresh();
  return null;
}

export async function addComment(postId: string, rawBody: string): Promise<PostActionState> {
  const body = trimToVisibleText(rawBody);

  if (!body) {
    return { errorMessage: "Escreva um comentário antes de enviar." };
  }

  if (body.length > MAXIMUM_COMMENT_LENGTH) {
    return { errorMessage: `O comentário pode ter no máximo ${MAXIMUM_COMMENT_LENGTH} caracteres.` };
  }

  const mentionLookup = await lookUpMentions(body);
  if ("errorMessage" in mentionLookup) {
    return mentionLookup;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, body, mentioned_user_ids: mentionLookup.mentionedUserIds });

  if (error?.code === FOREIGN_KEY_VIOLATION_ERROR_CODE) {
    return reportDeletedPost();
  }

  if (isRateLimitError(error)) {
    return { errorMessage: RATE_LIMIT_MESSAGE };
  }

  if (error) {
    console.error("Failed to add comment to post", postId, error);
    return { errorMessage: "Não foi possível comentar agora. Tente novamente." };
  }

  refresh();
  return null;
}

export async function confirmAnnouncementRead(postId: string): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.from("announcement_reads").insert({ post_id: postId });

  // A duplicate means the confirmation is already saved (e.g. a double click), which is the desired state.
  if (error && error.code !== "23505") {
    console.error("Failed to confirm reading announcement", postId, error);
    return { errorMessage: "Não foi possível confirmar a leitura. Tente novamente." };
  }

  refresh();
  return null;
}

export type ReminderResult = { remindedCount: number } | { errorMessage: string };

export async function remindAnnouncementReaders(postId: string): Promise<ReminderResult> {
  const supabase = await createClient();
  const { data: remindedCount, error } = await supabase.rpc("remind_announcement_readers", { target_post_id: postId });

  if (error?.code === ROW_LEVEL_SECURITY_ERROR_CODE) {
    return { errorMessage: "Só o RH pode enviar lembretes." };
  }

  if (error) {
    console.error("Failed to remind the readers of announcement", postId, error);
    return { errorMessage: "Não foi possível enviar os lembretes. Tente novamente." };
  }

  return { remindedCount };
}

export async function editPost(postId: string, rawBody: string): Promise<PostActionState> {
  const body = trimToVisibleText(rawBody);

  if (body.length > MAXIMUM_POST_LENGTH) {
    return { errorMessage: `A publicação pode ter no máximo ${MAXIMUM_POST_LENGTH} caracteres.` };
  }

  const mentionLookup = await lookUpMentions(body);
  if ("errorMessage" in mentionLookup) {
    return mentionLookup;
  }

  const supabase = await createClient();
  const { data: editedPosts, error } = await supabase
    .from("posts")
    .update({ body, mentioned_user_ids: mentionLookup.mentionedUserIds })
    .eq("id", postId)
    .select("id");

  // Only a post with a photo may be left without text.
  if (error?.code === CHECK_VIOLATION_ERROR_CODE) {
    return { errorMessage: "Escreva algo antes de salvar." };
  }

  if (error) {
    console.error("Failed to edit post", postId, error);
    return { errorMessage: "Não foi possível salvar a edição. Tente novamente." };
  }

  // RLS silently skips rows the viewer may not update, so no edited row means "not allowed" unless the post is gone.
  if (editedPosts.length === 0) {
    const { data: remainingPost, error: lookupError } = await supabase
      .from("posts")
      .select("id")
      .eq("id", postId)
      .maybeSingle();
    if (lookupError) {
      console.error("Failed to check whether a post still exists", postId, lookupError);
    }
    if (!lookupError && !remainingPost) {
      return reportDeletedPost();
    }
    return { errorMessage: "Você só pode editar as suas publicações, e enquetes não podem ser editadas." };
  }

  refresh();
  return null;
}

export async function editComment(commentId: string, rawBody: string): Promise<FormState> {
  const body = trimToVisibleText(rawBody);

  if (!body) {
    return { errorMessage: "Escreva o comentário antes de salvar." };
  }

  if (body.length > MAXIMUM_COMMENT_LENGTH) {
    return { errorMessage: `O comentário pode ter no máximo ${MAXIMUM_COMMENT_LENGTH} caracteres.` };
  }

  const mentionLookup = await lookUpMentions(body);
  if ("errorMessage" in mentionLookup) {
    return mentionLookup;
  }

  const supabase = await createClient();
  const { data: editedComments, error } = await supabase
    .from("comments")
    .update({ body, mentioned_user_ids: mentionLookup.mentionedUserIds })
    .eq("id", commentId)
    .select("id");

  if (error) {
    console.error("Failed to edit comment", commentId, error);
    return { errorMessage: "Não foi possível salvar a edição. Tente novamente." };
  }

  if (editedComments.length === 0) {
    return { errorMessage: "Você só pode editar os seus próprios comentários." };
  }

  refresh();
  return null;
}
