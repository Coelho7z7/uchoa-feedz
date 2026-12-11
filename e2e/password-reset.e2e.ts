import { expect, test, type APIRequestContext } from "@playwright/test";
import { createTestPerson, deleteCreatedTestPeople } from "../src/test/local-supabase";
import { signIn } from "./sign-in";

// The local Supabase delivers every e-mail to Mailpit instead of sending it.
const MAILPIT_URL = "http://127.0.0.1:54324";

type MailpitSearchResult = { messages: { ID: string }[] };

test.afterAll(deleteCreatedTestPeople);

// The e-mail links to the local Supabase's site_url, whose port is not the one the tests use, so only the token is kept.
async function findRecoveryPath(request: APIRequestContext, email: string) {
  const searchResponse = await request.get(`${MAILPIT_URL}/api/v1/search`, { params: { query: `to:"${email}"` } });
  const { messages } = (await searchResponse.json()) as MailpitSearchResult;
  if (messages.length === 0) {
    return null;
  }

  const messageResponse = await request.get(`${MAILPIT_URL}/api/v1/message/${messages[0].ID}`);
  const { HTML } = (await messageResponse.json()) as { HTML: string };
  const tokenHash = /token_hash=([\w-]+)/.exec(HTML)?.[1];
  return tokenHash ? `/auth/confirm?token_hash=${tokenHash}&type=recovery` : null;
}

test("reset a forgotten password from the e-mail link", async ({ page, request }) => {
  const person = await createTestPerson();
  const newPassword = "senha-nova-e2e";

  await page.goto("/login");
  await page.getByRole("link", { name: "Esqueci minha senha" }).click();
  await page.getByLabel("E-mail").fill(person.email);
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByText("você vai receber um link")).toBeVisible();

  let recoveryPath: string | null = null;
  await expect.poll(async () => (recoveryPath = await findRecoveryPath(request, person.email))).not.toBeNull();
  await page.goto(recoveryPath!);
  await expect(page).toHaveURL("/reset-password");
  await page.getByLabel("Nova senha", { exact: true }).fill(newPassword);
  await page.getByRole("button", { name: "Salvar e entrar" }).click();
  await expect(page).toHaveURL("/");

  await page.context().clearCookies();
  await signIn(page, person.email, newPassword);
});
