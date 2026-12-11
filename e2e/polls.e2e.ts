import { expect, test } from "@playwright/test";
import { openComposer, signInAsLocalHr, uniqueText } from "./sign-in";

test("create a poll, vote, change the vote, take it back and delete the poll", async ({ page }) => {
  const question = uniqueText("Enquete de teste");

  await signInAsLocalHr(page);

  await openComposer(page);
  await page.getByRole("button", { name: "Enquete", exact: true }).click();
  await page.getByPlaceholder("Faça uma pergunta para o time").fill(question);
  await page.getByLabel("Opção 1", { exact: true }).fill("Sim");
  await page.getByLabel("Opção 2", { exact: true }).fill("Não");
  await page.getByRole("button", { name: "Publicar enquete" }).click();

  const poll = page.locator("article").filter({ hasText: question });
  const yesOption = poll.getByRole("button", { name: /^Sim/ });
  const noOption = poll.getByRole("button", { name: /^Não/ });
  await expect(poll.getByText("Vote para ver o resultado")).toBeVisible();

  await yesOption.click();
  await expect(yesOption).toHaveAttribute("aria-pressed", "true");
  await expect(yesOption).toContainText("100%");
  await expect(poll.getByText("1 voto", { exact: true })).toBeVisible();

  // The vote is saved, not only shown while the page is open.
  await page.reload();
  await expect(yesOption).toHaveAttribute("aria-pressed", "true");

  await noOption.click();
  await expect(noOption).toHaveAttribute("aria-pressed", "true");
  await expect(yesOption).toHaveAttribute("aria-pressed", "false");
  await expect(poll.getByText("1 voto", { exact: true })).toBeVisible();

  await poll.getByRole("button", { name: "Retirar voto" }).click();
  await expect(poll.getByText("0 votos", { exact: true })).toBeVisible();

  await page.reload();
  await expect(poll.getByText("0 votos", { exact: true })).toBeVisible();
  await expect(poll.getByText("Vote para ver o resultado")).toBeVisible();

  await poll.getByRole("button", { name: "Opções da publicação" }).click();
  await page.getByRole("menuitem", { name: "Excluir publicação" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(poll).toHaveCount(0);
});
