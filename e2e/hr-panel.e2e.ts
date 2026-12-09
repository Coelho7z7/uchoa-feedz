import { expect, test } from "@playwright/test";
import { createTestPerson, deleteCreatedTestPeople, TEST_PERSON_PASSWORD } from "../src/test/local-supabase";
import { signIn, signInAsLocalHr, uniqueText } from "./sign-in";

test.afterAll(deleteCreatedTestPeople);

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
  await expect(page.getByRole("button", { name: "Elogio", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Comunicado", exact: true })).toHaveCount(0);

  await page.goto("/admin");
  await expect(page.getByText("Página não encontrada")).toBeVisible();
});

test("HR publishes an announcement and sees a member confirm reading it", async ({ page, browser }) => {
  const announcementText = uniqueText("Comunicado de teste");
  const member = await createTestPerson({ role: "member" });

  await signInAsLocalHr(page);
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
