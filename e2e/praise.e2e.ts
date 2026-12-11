import { expect, test } from "@playwright/test";
import { openComposer, signInAsLocalHr, uniqueText } from "./sign-in";

// A colleague from supabase/seed/demo-data.sql.
const PRAISED_NAME = "Beatriz Almeida";

test("praise a colleague, find it on the Elogios page and delete it", async ({ page }) => {
  const praiseText = uniqueText("Elogio de teste");

  await signInAsLocalHr(page);

  await openComposer(page);
  await page.getByRole("button", { name: "Elogio", exact: true }).click();
  await page.getByPlaceholder("Buscar colega pelo nome").fill(PRAISED_NAME);
  await page.getByRole("option", { name: PRAISED_NAME }).click();
  await page.getByRole("button", { name: "Trabalho em equipe" }).click();
  await page.getByPlaceholder("Conte o que essa pessoa fez").fill(praiseText);
  await page.getByRole("button", { name: "Enviar elogio" }).click();
  await expect(page.getByText(`Elogio enviado para ${PRAISED_NAME.split(" ")[0]}`)).toBeVisible();

  await page.goto("/praise");
  const praise = page.locator("article").filter({ hasText: praiseText });
  await expect(praise.getByRole("link", { name: PRAISED_NAME })).toBeVisible();
  await expect(praise.getByText("Trabalho em equipe")).toBeVisible();

  await praise.getByRole("button", { name: "Opções da publicação" }).click();
  await page.getByRole("menuitem", { name: "Excluir publicação" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(praise).toHaveCount(0);
});
