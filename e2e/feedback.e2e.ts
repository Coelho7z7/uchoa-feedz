import { expect, test } from "@playwright/test";
import { signInAsLocalHr, uniqueText } from "./sign-in";

// A colleague from supabase/seed/demo-data.sql.
const RECIPIENT_NAME = "Beatriz Almeida";

test("send private feedback and find it among the sent ones", async ({ page }) => {
  const feedbackText = uniqueText("Feedback de teste");

  await signInAsLocalHr(page);
  await page.goto("/feedback");

  await page.getByRole("button", { name: "Novo feedback" }).click();
  await page.getByPlaceholder("Buscar colega pelo nome").fill(RECIPIENT_NAME);
  await page.getByRole("option", { name: RECIPIENT_NAME }).click();
  await page.getByLabel("Mensagem").fill(feedbackText);
  await page.getByRole("button", { name: "Enviar feedback" }).click();
  await expect(page.getByRole("button", { name: "Enviar feedback" })).toHaveCount(0);

  await page.goto("/feedback?box=sent");
  await expect(page.getByText(feedbackText)).toBeVisible();
});
