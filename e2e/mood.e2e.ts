import { expect, test } from "@playwright/test";
import { signInAsLocalHr } from "./sign-in";

test("answer the mood check-in and change the answer", async ({ page }) => {
  await signInAsLocalHr(page);

  // The check-in shows twice (side column and above the timeline), and only one of them fits each screen size.
  const question = page.getByText("Como você está hoje?").filter({ visible: true });
  const changeButton = page.getByRole("button", { name: "Mudar" }).filter({ visible: true });
  const moodButton = (label: string) =>
    page.getByRole("button", { name: label, exact: true }).filter({ visible: true });

  // The local database keeps one answer per day, so an earlier run today may have answered already.
  await expect(question.or(changeButton)).toBeVisible();
  if (await changeButton.isVisible()) {
    await changeButton.click();
  }

  await moodButton("Bem").click();
  await expect(page.getByText("Hoje você está bem").filter({ visible: true })).toBeVisible();

  await page.reload();
  await expect(page.getByText("Hoje você está bem").filter({ visible: true })).toBeVisible();

  await changeButton.click();
  await moodButton("Muito bem").click();
  await expect(page.getByText("Hoje você está muito bem").filter({ visible: true })).toBeVisible();

  // A second answer on the same day replaces the first one.
  await page.reload();
  await expect(page.getByText("Hoje você está muito bem").filter({ visible: true })).toBeVisible();
});
