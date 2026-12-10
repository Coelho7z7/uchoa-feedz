import { expect, test } from "@playwright/test";
import { signInAsLocalHr, uniqueText } from "./sign-in";

// A word from a praise in supabase/seed/demo-data.sql.
const SEEDED_WORD = "porcelanato";

test("search the Mural and see a message when nothing matches", async ({ page }) => {
  await signInAsLocalHr(page);
  const searchBox = page.getByRole("searchbox", { name: "Buscar no mural" });

  await searchBox.fill(SEEDED_WORD);
  await searchBox.press("Enter");
  await expect(page).toHaveURL(`/?q=${SEEDED_WORD}`);
  await expect(page.locator("article").filter({ hasText: SEEDED_WORD }).first()).toBeVisible();

  await searchBox.fill(uniqueText("inexistente"));
  await searchBox.press("Enter");
  await expect(page.getByText("Nenhuma publicação encontrada")).toBeVisible();
  await expect(page.locator("article")).toHaveCount(0);
});
