import { expect, test } from "@playwright/test";
import { createTestPerson, deleteCreatedTestPeople, TEST_PERSON_PASSWORD } from "../src/test/local-supabase";
import { deletePost, openComposer, signIn, signInAsLocalHr, uniqueText } from "./sign-in";

test.afterAll(deleteCreatedTestPeople);

test("mention a colleague, who is notified and opens the post", async ({ page, browser }) => {
  const postText = uniqueText("Menção de teste");
  const colleague = await createTestPerson();

  await signInAsLocalHr(page);
  await openComposer(page);
  await page
    .getByPlaceholder("Compartilhe uma novidade ou uma conquista")
    .fill(`${postText} @${colleague.fullName.slice(0, 9)}`);
  await page.getByRole("option", { name: colleague.fullName }).click();
  await page.getByRole("button", { name: "Publicar", exact: true }).click();

  const post = page.locator("article").filter({ hasText: postText });
  await expect(post.getByRole("link", { name: colleague.fullName })).toBeVisible();

  const colleagueContext = await browser.newContext();
  const colleaguePage = await colleagueContext.newPage();
  await signIn(colleaguePage, colleague.email, TEST_PERSON_PASSWORD);
  await colleaguePage.getByRole("link", { name: "Notificações" }).first().click();
  await colleaguePage.getByRole("link", { name: /RH Local mencionou você/ }).click();
  await expect(colleaguePage.getByText(postText)).toBeVisible();
  await colleagueContext.close();

  await deletePost(page, post);
});
