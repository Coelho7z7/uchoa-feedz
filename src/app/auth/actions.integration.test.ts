import { afterEach, describe, expect, it, vi } from "vitest";
import { completeWelcome, requestPasswordReset, resetPassword, signIn, signInToDemo } from "@/app/auth/actions";
import { INVALID_NAME_MESSAGE, TAKEN_NAME_MESSAGE } from "@/lib/auth";
import { DEMO_ACCOUNTS, type DemoRole } from "@/lib/demo-site";
import {
  actAs,
  createTestPerson,
  localAdminClient,
  TEST_PERSON_PASSWORD,
  type TestPerson,
} from "@/test/local-supabase";
import { redirectDestinationOf } from "@/test/redirect";

// Without Cloudflare's visitor address the sign-in limits are skipped, as in local development.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const NEW_PASSWORD = "nova-senha-integracao";

function formWith(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }
  return formData;
}

async function profileOf(person: TestPerson) {
  const { data: profile } = await localAdminClient
    .from("profiles")
    .select("full_name, welcomed_at")
    .eq("id", person.id)
    .single();
  return profile!;
}

describe("signIn", () => {
  it("asks for both the e-mail and the password", async () => {
    expect(await signIn(null, formWith({ email: "  ", password: "" }))).toEqual({
      errorMessage: "Informe seu e-mail e sua senha.",
    });
  });

  it("refuses a wrong password", async () => {
    const person = await createTestPerson();

    actAs(person);
    expect(await signIn(null, formWith({ email: person.email, password: "senha-errada" }))).toEqual({
      errorMessage: "E-mail ou senha incorretos.",
    });
  });

  it("tells someone whose access was turned off that they are blocked", async () => {
    const person = await createTestPerson();
    await localAdminClient.auth.admin.updateUserById(person.id, { ban_duration: "876000h" });

    actAs(person);
    expect(await signIn(null, formWith({ email: person.email, password: TEST_PERSON_PASSWORD }))).toEqual({
      errorMessage: "Seu acesso ao Uchôa Feedz foi bloqueado. Se achar que é um engano, fale com o RH.",
    });
  });

  it("opens the feed with the right password", async () => {
    const person = await createTestPerson();

    actAs(person);
    expect(await redirectDestinationOf(signIn(null, formWith({ email: person.email, password: TEST_PERSON_PASSWORD })))).toBe(
      "/",
    );
  });
});

// A fresh test person only lends its client: the demo buttons sign that client in as a demo account.
describe("signInToDemo", () => {
  afterEach(() => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_SITE", "");
  });

  it("does nothing outside the demo site", async () => {
    actAs(await createTestPerson());
    expect(await signInToDemo("admin")).toEqual({ errorMessage: "Este acesso só existe no site de demonstração." });
  });

  it("refuses a role the demo doesn't have", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_SITE", "true");
    actAs(await createTestPerson());
    expect(await signInToDemo("toString" as DemoRole)).toEqual({
      errorMessage: "Não foi possível entrar na demonstração agora. Tente novamente.",
    });
  });

  it("signs in as the demo member", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_SITE", "true");
    const visitor = await createTestPerson();

    actAs(visitor);
    expect(await redirectDestinationOf(signInToDemo("member"))).toBe("/");

    const { data: claimsResult } = await visitor.client.auth.getClaims();
    expect(claimsResult?.claims.email).toBe(DEMO_ACCOUNTS.member.email);
  });

  it("signs in as the demo HR with HR powers, without asking for the authenticator code", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_SITE", "true");
    const visitor = await createTestPerson();

    actAs(visitor);
    expect(await redirectDestinationOf(signInToDemo("admin"))).toBe("/");

    const { data: isAdmin } = await visitor.client.rpc("is_admin");
    expect(isAdmin).toBe(true);
  });
});

describe("completeWelcome", () => {
  it("saves the chosen name and password and opens the feed", async () => {
    const newcomer = await createTestPerson();
    const chosenName = `${newcomer.fullName} Silva`;

    actAs(newcomer);
    expect(await redirectDestinationOf(completeWelcome(null, formWith({ fullName: chosenName, password: NEW_PASSWORD })))).toBe(
      "/",
    );

    const profile = await profileOf(newcomer);
    expect(profile.full_name).toBe(chosenName);
    expect(profile.welcomed_at).not.toBeNull();
    const { error } = await newcomer.client.auth.signInWithPassword({ email: newcomer.email, password: NEW_PASSWORD });
    expect(error).toBeNull();
  });

  it("refuses a name already used by a colleague", async () => {
    const colleague = await createTestPerson();
    const newcomer = await createTestPerson();

    actAs(newcomer);
    expect(
      await completeWelcome(null, formWith({ fullName: colleague.fullName.toUpperCase(), password: NEW_PASSWORD })),
    ).toEqual({ errorMessage: TAKEN_NAME_MESSAGE });
    expect((await profileOf(newcomer)).welcomed_at).toBeNull();
  });

  it.each(["Ana 123", "Ana <script>", "- -"])("refuses the name %j", async (fullName) => {
    actAs(await createTestPerson());
    expect(await completeWelcome(null, formWith({ fullName, password: NEW_PASSWORD }))).toEqual({
      errorMessage: INVALID_NAME_MESSAGE,
    });
  });

  it("refuses a short password", async () => {
    actAs(await createTestPerson());
    expect(await completeWelcome(null, formWith({ fullName: "Ana Souza", password: "curta" }))).toEqual({
      errorMessage: "A senha precisa ter pelo menos 8 caracteres.",
    });
  });

  it("does not let someone already welcomed change their name again", async () => {
    const person = await createTestPerson();
    await localAdminClient.from("profiles").update({ welcomed_at: new Date().toISOString() }).eq("id", person.id);

    actAs(person);
    expect(
      await redirectDestinationOf(completeWelcome(null, formWith({ fullName: "Outro Nome", password: NEW_PASSWORD }))),
    ).toBe("/");
    expect((await profileOf(person)).full_name).toBe(person.fullName);
  });
});

describe("requestPasswordReset", () => {
  it("asks for the e-mail", async () => {
    expect(await requestPasswordReset(null, formWith({ email: " " }))).toEqual({
      status: "error",
      errorMessage: "Informe seu e-mail.",
    });
  });

  it("gives the same answer for an e-mail without an account", async () => {
    actAs(await createTestPerson());
    expect(
      await requestPasswordReset(null, formWith({ email: `ninguem.${crypto.randomUUID()}@integration.uchoa.local` })),
    ).toEqual({ status: "sent" });
  });
});

describe("resetPassword", () => {
  it("refuses a short password", async () => {
    expect(await resetPassword(null, formWith({ password: "curta" }))).toEqual({
      errorMessage: "A senha precisa ter pelo menos 8 caracteres.",
    });
  });

  it("refuses the password already in use", async () => {
    actAs(await createTestPerson());
    expect(await resetPassword(null, formWith({ password: TEST_PERSON_PASSWORD }))).toEqual({
      errorMessage: "Escolha uma senha diferente da anterior.",
    });
  });

  it("saves the new password and opens the feed", async () => {
    const person = await createTestPerson();

    actAs(person);
    expect(await redirectDestinationOf(resetPassword(null, formWith({ password: NEW_PASSWORD })))).toBe("/");

    const { error } = await person.client.auth.signInWithPassword({ email: person.email, password: NEW_PASSWORD });
    expect(error).toBeNull();
  });
});
