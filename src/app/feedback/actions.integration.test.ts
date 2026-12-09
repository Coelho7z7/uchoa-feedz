import { beforeAll, describe, expect, it } from "vitest";
import { replyToFeedback, sendFeedback } from "@/app/feedback/actions";
import { RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { actAs, createTestPerson, localAdminClient, type TestPerson } from "@/test/local-supabase";

async function latestFeedbackIdOf(person: TestPerson) {
  const { data: feedback, error } = await localAdminClient
    .from("feedbacks")
    .select("id")
    .eq("author_id", person.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (error) {
    throw new Error(`Could not find the latest feedback of ${person.fullName}: ${error.message}`);
  }
  return feedback.id;
}

async function replyBodiesOf(feedbackId: string) {
  const { data: replies } = await localAdminClient
    .from("feedback_replies")
    .select("body")
    .eq("feedback_id", feedbackId)
    .order("created_at");
  return replies!.map((reply) => reply.body);
}

let author: TestPerson;
let recipient: TestPerson;

beforeAll(async () => {
  author = await createTestPerson();
  recipient = await createTestPerson();
});

describe("sendFeedback", () => {
  it("sends a private feedback to a colleague", async () => {
    actAs(author);
    expect(await sendFeedback(recipient.id, "recognition", "Ótima apresentação ontem.")).toBeNull();

    const { data: feedback } = await localAdminClient
      .from("feedbacks")
      .select("recipient_id, kind, body")
      .eq("id", await latestFeedbackIdOf(author))
      .single();
    expect(feedback).toEqual({ recipient_id: recipient.id, kind: "recognition", body: "Ótima apresentação ontem." });
  });

  it("refuses a feedback to yourself", async () => {
    actAs(author);
    expect(await sendFeedback(author.id, "suggestion", "Posso melhorar.")).toEqual({
      errorMessage: "Você não pode enviar um feedback para si mesmo.",
    });
  });

  it("refuses a kind that does not exist", async () => {
    actAs(author);
    expect(await sendFeedback(recipient.id, "complaint", "Reclamação")).toEqual({
      errorMessage: "Escolha se é um reconhecimento ou uma sugestão.",
    });
  });

  it("explains the limit once someone sends too many in a minute", async () => {
    const hastyPerson = await createTestPerson();

    actAs(hastyPerson);
    for (let feedbackNumber = 1; feedbackNumber <= 5; feedbackNumber++) {
      expect(await sendFeedback(recipient.id, "suggestion", `Sugestão ${feedbackNumber}`)).toBeNull();
    }

    expect(await sendFeedback(recipient.id, "suggestion", "Sugestão 6")).toEqual({ errorMessage: RATE_LIMIT_MESSAGE });
  });
});

describe("replyToFeedback", () => {
  it("lets only the two people in a feedback reply to it", async () => {
    actAs(author);
    expect(await sendFeedback(recipient.id, "suggestion", "Podemos revisar o cronograma?")).toBeNull();
    const feedbackId = await latestFeedbackIdOf(author);

    actAs(recipient);
    expect(await replyToFeedback(feedbackId, "Claro, amanhã cedo.")).toBeNull();
    actAs(author);
    expect(await replyToFeedback(feedbackId, "Combinado.")).toBeNull();

    const outsider = await createTestPerson();
    actAs(outsider);
    expect(await replyToFeedback(feedbackId, "Também quero opinar.")).toEqual({
      errorMessage: "Não foi possível enviar a resposta. Tente novamente.",
    });

    expect(await replyBodiesOf(feedbackId)).toEqual(["Claro, amanhã cedo.", "Combinado."]);
  });

  it("refuses an empty reply", async () => {
    actAs(recipient);
    expect(await replyToFeedback(crypto.randomUUID(), "   ")).toEqual({
      errorMessage: "Escreva a resposta antes de enviar.",
    });
  });
});
