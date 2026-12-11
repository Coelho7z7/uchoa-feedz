import { expect, test } from "@playwright/test";
import { createTestPerson, deleteCreatedTestPeople, TEST_PERSON_PASSWORD } from "../src/test/local-supabase";
import { signIn, TEST_PHOTO } from "./sign-in";

test.afterAll(deleteCreatedTestPeople);

test("change your own profile photo", async ({ page }) => {
  const person = await createTestPerson();

  await signIn(page, person.email, TEST_PERSON_PASSWORD);
  await page.goto(`/people/${person.id}`);
  const fileChooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Trocar foto" }).click();
  await (await fileChooser).setFiles(TEST_PHOTO);
  await expect(page.getByText("Foto atualizada")).toBeVisible();

  // The photo is saved in the person's own storage folder, not only previewed.
  await page.reload();
  await expect(page.locator(`img[src*="${person.id}"]`).filter({ visible: true }).first()).toBeVisible();
});
