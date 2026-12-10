import { beforeAll, describe, expect, it } from "vitest";
import {
  addComment,
  castPollVote,
  confirmAnnouncementRead,
  createPoll,
  createPost,
  deleteComment,
  deletePost,
  editComment,
  editPost,
  remindAnnouncementReaders,
  setPostPinned,
  toggleReaction,
} from "@/app/feed/actions";
import { POST_IMAGES_BUCKET, UNSUPPORTED_IMAGE_MESSAGE } from "@/lib/post-images";
import { RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { actAs, createTestPerson, localAdminClient, type TestPerson } from "@/test/local-supabase";

async function latestPostIdOf(person: TestPerson) {
  const { data: post, error } = await localAdminClient
    .from("posts")
    .select("id")
    .eq("author_id", person.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (error) {
    throw new Error(`Could not find the latest post of ${person.fullName}: ${error.message}`);
  }
  return post.id;
}

async function publishAs(person: TestPerson, body: string) {
  actAs(person);
  expect(await createPost(body, { kind: "post" })).toBeNull();
  return latestPostIdOf(person);
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d];

// Uploads straight to Storage, like a script would, declaring the file a PNG whatever its bytes are.
async function uploadAs(person: TestPerson, bytes: Uint8Array) {
  const imagePath = `${person.id}/${crypto.randomUUID()}.png`;
  const { error } = await person.client.storage.from(POST_IMAGES_BUCKET).upload(imagePath, bytes, { contentType: "image/png" });
  if (error) {
    throw new Error(`Could not upload the test image: ${error.message}`);
  }
  return imagePath;
}

async function postExists(postId: string) {
  const { data: post } = await localAdminClient.from("posts").select("id").eq("id", postId).maybeSingle();
  return post !== null;
}

let member: TestPerson;
let colleague: TestPerson;
let hr: TestPerson;

beforeAll(async () => {
  member = await createTestPerson({ department: "engineering" });
  colleague = await createTestPerson({ department: "finance" });
  hr = await createTestPerson({ role: "admin", department: "human_resources" });
});

describe("createPost", () => {
  it("publishes a post and records the people mentioned in it", async () => {
    const postId = await publishAs(member, `Bom dia, @${colleague.fullName}!`);

    const { data: post } = await localAdminClient.from("posts").select("body, mentioned_user_ids").eq("id", postId).single();
    expect(post).toEqual({ body: `Bom dia, @${colleague.fullName}!`, mentioned_user_ids: [colleague.id] });
  });

  it("publishes a photo whose bytes are a real image", async () => {
    const imagePath = await uploadAs(member, new Uint8Array(PNG_SIGNATURE));

    actAs(member);
    expect(await createPost("", { kind: "post" }, imagePath)).toBeNull();
  });

  it("refuses a file that only claims to be an image", async () => {
    const imagePath = await uploadAs(member, new TextEncoder().encode("%PDF-1.7 not a photo"));

    actAs(member);
    expect(await createPost("Olha isso", { kind: "post" }, imagePath)).toEqual({ errorMessage: UNSUPPORTED_IMAGE_MESSAGE });
  });

  it("refuses a photo that was never uploaded", async () => {
    actAs(member);
    expect(await createPost("Olha isso", { kind: "post" }, `${member.id}/${crypto.randomUUID()}.png`)).toEqual({
      errorMessage: "Não foi possível encontrar a foto. Envie de novo.",
    });
  });

  it("refuses an announcement from someone outside HR", async () => {
    actAs(member);
    expect(await createPost("Comunicado falso", { kind: "announcement" })).toEqual({
      errorMessage: "Só o RH pode publicar comunicados.",
    });
  });

  it("refuses praise for yourself", async () => {
    actAs(member);
    const selfPraise = { kind: "praise", target: { kind: "person", personId: member.id }, value: "teamwork" } as const;
    expect(await createPost("Mandei bem", selfPraise)).toEqual({ errorMessage: "Você não pode elogiar a si mesmo." });
  });

  it("refuses praise for your own department", async () => {
    actAs(member);
    const ownDepartmentPraise = {
      kind: "praise",
      target: { kind: "department", department: "engineering" },
      value: "quality",
    } as const;
    expect(await createPost("Somos os melhores", ownDepartmentPraise)).toEqual({
      errorMessage: "Você não pode elogiar o seu próprio setor.",
    });
  });

  it("explains the limit once someone publishes too much in a minute", async () => {
    const hastyPerson = await createTestPerson();
    actAs(hastyPerson);
    for (let postNumber = 1; postNumber <= 5; postNumber++) {
      expect(await createPost(`Publicação ${postNumber}`, { kind: "post" })).toBeNull();
    }

    expect(await createPost("Publicação 6", { kind: "post" })).toEqual({ errorMessage: RATE_LIMIT_MESSAGE });
  });
});

describe("editPost", () => {
  it("refuses to edit someone else's post", async () => {
    const postId = await publishAs(colleague, "Post do colega");

    actAs(member);
    expect(await editPost(postId, "Editado por outra pessoa")).toEqual({
      errorMessage: "Você só pode editar as suas publicações, e enquetes não podem ser editadas.",
    });
  });

  it("refuses to leave a post without photo empty", async () => {
    const postId = await publishAs(member, "Texto que vai sumir");

    expect(await editPost(postId, "   ")).toEqual({ errorMessage: "Escreva algo antes de salvar." });
  });

  it("tells that the post was deleted while it was being edited", async () => {
    const postId = await publishAs(member, "Post que será excluído");
    expect(await deletePost(postId)).toBeNull();

    expect(await editPost(postId, "Edição tardia")).toEqual({
      errorMessage: "Essa publicação foi excluída.",
      isPostDeleted: true,
    });
  });
});

describe("deletePost", () => {
  it("does not delete someone else's post", async () => {
    const postId = await publishAs(colleague, "Não pode ser apagado por outra pessoa");

    actAs(member);
    expect(await deletePost(postId)).toEqual({
      errorMessage: "Essa publicação já foi excluída ou não pode ser excluída por você.",
    });
    expect(await postExists(postId)).toBe(true);
  });
});

describe("setPostPinned", () => {
  it("lets only HR pin a post", async () => {
    const postId = await publishAs(member, "Post para fixar");

    expect(await setPostPinned(postId, true)).toEqual({ errorMessage: "Só o RH pode fixar publicações no topo." });

    actAs(hr);
    expect(await setPostPinned(postId, true)).toBeNull();
  });
});

describe("toggleReaction", () => {
  it("treats a double click as a single reaction", async () => {
    const postId = await publishAs(colleague, "Post para reagir");

    actAs(member);
    expect(await toggleReaction(postId, "clap", true)).toBeNull();
    expect(await toggleReaction(postId, "clap", true)).toBeNull();

    const { count } = await localAdminClient
      .from("post_reactions")
      .select("*", { count: "exact", head: true })
      .eq("post_id", postId);
    expect(count).toBe(1);
  });

  it("refuses a reaction that does not exist", async () => {
    actAs(member);
    expect(await toggleReaction(crypto.randomUUID(), "angry", true)).toEqual({ errorMessage: "Reação inválida." });
  });

  it("tells that the post was deleted", async () => {
    actAs(member);
    expect(await toggleReaction(crypto.randomUUID(), "like", true)).toEqual({
      errorMessage: "Essa publicação foi excluída.",
      isPostDeleted: true,
    });
  });
});

describe("comments", () => {
  it("tells that the post was deleted when commenting on it", async () => {
    actAs(member);
    expect(await addComment(crypto.randomUUID(), "Comentário perdido")).toEqual({
      errorMessage: "Essa publicação foi excluída.",
      isPostDeleted: true,
    });
  });

  it("lets only the author edit or delete a comment", async () => {
    const postId = await publishAs(member, "Post para comentar");
    actAs(colleague);
    expect(await addComment(postId, "Comentário do colega")).toBeNull();
    const { data: comment } = await localAdminClient.from("comments").select("id").eq("post_id", postId).single();

    actAs(member);
    expect(await editComment(comment!.id, "Editado por outra pessoa")).toEqual({
      errorMessage: "Você só pode editar os seus próprios comentários.",
    });
    expect(await deleteComment(comment!.id)).toEqual({
      errorMessage: "Você só pode excluir os seus próprios comentários.",
    });

    actAs(colleague);
    expect(await deleteComment(comment!.id)).toBeNull();
  });
});

describe("castPollVote", () => {
  it("casts, changes and removes a vote", async () => {
    actAs(colleague);
    expect(await createPoll("Qual o melhor dia para a confraternização?", ["Sexta", "Sábado"])).toBeNull();
    const pollId = await latestPostIdOf(colleague);
    const { data: options } = await localAdminClient.from("poll_options").select("id").eq("post_id", pollId).order("position");
    const [fridayId, saturdayId] = options!.map((option) => option.id);

    async function memberVote() {
      const { data: votes } = await localAdminClient.from("poll_votes").select("option_id").eq("user_id", member.id);
      return votes!.map((vote) => vote.option_id);
    }

    actAs(member);
    expect(await castPollVote(pollId, fridayId)).toBeNull();
    expect(await memberVote()).toEqual([fridayId]);

    expect(await castPollVote(pollId, saturdayId)).toBeNull();
    expect(await memberVote()).toEqual([saturdayId]);

    expect(await castPollVote(pollId, null)).toBeNull();
    expect(await memberVote()).toEqual([]);
  });
});

describe("announcements", () => {
  it("accepts a repeated read confirmation and lets only HR send reminders", async () => {
    actAs(hr);
    expect(await createPost("Comunicado oficial", { kind: "announcement" })).toBeNull();
    const announcementId = await latestPostIdOf(hr);

    actAs(member);
    expect(await confirmAnnouncementRead(announcementId)).toBeNull();
    expect(await confirmAnnouncementRead(announcementId)).toBeNull();
    expect(await remindAnnouncementReaders(announcementId)).toEqual({ errorMessage: "Só o RH pode enviar lembretes." });

    actAs(hr);
    expect(await remindAnnouncementReaders(announcementId)).toMatchObject({ remindedCount: expect.any(Number) });
  });
});
