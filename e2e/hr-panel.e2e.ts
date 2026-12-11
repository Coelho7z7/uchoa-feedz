import { expect, test } from "@playwright/test";
import {
  createTestPerson,
  deleteCreatedTestPeople,
  localAdminClient,
  TEST_PERSON_PASSWORD,
} from "../src/test/local-supabase";
import { generateTotpCode } from "../src/test/totp";
import { openComposer, signIn, signInAsLocalHr, submitSignIn, uniqueText } from "./sign-in";

test.afterAll(deleteCreatedTestPeople);

test("someone new in HR connects an authenticator app before opening the panel", async ({ page }) => {
  const newHrPerson = await createTestPerson({ role: "member" });
  const { error } = await localAdminClient.from("profiles").update({ role: "admin" }).eq("id", newHrPerson.id);
  expect(error).toBeNull();

  await submitSignIn(page, newHrPerson.email, TEST_PERSON_PASSWORD);
  await expect(page).toHaveURL("/mfa");
  await page.getByRole("button", { name: "Mostrar QR code" }).click();
  await expect(page.getByRole("img", { name: "QR code para conectar o app autenticador" })).toBeVisible();

  const authenticatorKey = await page.locator("code").textContent();
  await page.getByLabel("Código do app").fill(generateTotpCode(authenticatorKey ?? ""));
  await page.getByRole("button", { name: "Confirmar" }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/admin");
  await expect(page.getByRole("link", { name: "Visão geral" })).toBeVisible();
});

test("HR opens the panel and finds a colleague in the team list", async ({ page }) => {
  await signInAsLocalHr(page);
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: "Visão geral" })).toBeVisible();

  await page.getByRole("link", { name: /^Equipe \(\d+\)$/ }).click();
  await page.getByLabel("Buscar por nome, e-mail ou cargo").fill("Beatriz Almeida");
  await expect(page.getByRole("region", { name: "Equipe" }).getByText("Beatriz Almeida")).toBeVisible();
});

test("a member can't open the HR panel or publish announcements", async ({ page }) => {
  const member = await createTestPerson({ role: "member" });

  await signIn(page, member.email, TEST_PERSON_PASSWORD);
  await openComposer(page);
  await expect(page.getByRole("button", { name: "Elogio", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Comunicado", exact: true })).toHaveCount(0);

  await page.goto("/admin");
  await expect(page.getByText("Página não encontrada")).toBeVisible();
});

test("HR publishes an announcement and sees a member confirm reading it", async ({ page, browser }) => {
  const announcementText = uniqueText("Comunicado de teste");
  const member = await createTestPerson({ role: "member" });

  await signInAsLocalHr(page);
  await openComposer(page);
  await page.getByRole("button", { name: "Comunicado", exact: true }).click();
  await page.getByPlaceholder("Escreva o comunicado para toda a empresa").fill(announcementText);
  await page.getByRole("button", { name: "Publicar comunicado" }).click();

  const announcement = page.locator("article").filter({ hasText: announcementText });
  await expect(announcement.getByText("Comunicado seu")).toBeVisible();
  await expect(announcement.getByRole("link", { name: /0 confirmaram/ })).toBeVisible();

  const memberContext = await browser.newContext();
  const memberPage = await memberContext.newPage();
  await signIn(memberPage, member.email, TEST_PERSON_PASSWORD);
  const memberAnnouncement = memberPage.locator("article").filter({ hasText: announcementText });
  await memberAnnouncement.getByRole("button", { name: "Li e estou ciente" }).click();
  await expect(memberAnnouncement.getByText("Você confirmou a leitura")).toBeVisible();
  await memberContext.close();

  await page.reload();
  await expect(announcement.getByRole("link", { name: /1 confirmou/ })).toBeVisible();

  await announcement.getByRole("button", { name: "Opções da publicação" }).click();
  await page.getByRole("menuitem", { name: "Excluir publicação" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(announcement).toHaveCount(0);
});

test("HR blocks a colleague's access and finds it in the HR action log", async ({ page }) => {
  const member = await createTestPerson({ role: "member" });

  await signInAsLocalHr(page);
  await page.goto("/admin?section=team");
  await page.getByLabel("Buscar por nome, e-mail ou cargo").fill(member.fullName);
  const team = page.getByRole("region", { name: "Equipe" });
  await team.getByRole("button", { name: "Editar" }).click();
  await team.getByRole("button", { name: "Bloquear acesso" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Bloquear acesso" }).click();
  await expect(page.getByText(/^Acesso de .+ bloqueado$/)).toBeVisible();

  await page.getByRole("link", { name: "Registro" }).click();
  await expect(page.getByText(`tirou o acesso de ${member.fullName}`).first()).toBeVisible();
});
