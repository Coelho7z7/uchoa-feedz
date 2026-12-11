import { expect, test } from "@playwright/test";
import { deletePost, openComposer, signInAsLocalHr, TEST_PHOTO, uniqueText } from "./sign-in";

test("publish a post with a photo", async ({ page }) => {
  const postText = uniqueText("Publicação com foto");

  await signInAsLocalHr(page);
  await openComposer(page);
  const fileChooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Foto", exact: true }).click();
  await (await fileChooser).setFiles(TEST_PHOTO);
  await expect(page.getByRole("button", { name: "Remover foto" })).toBeVisible();
  await page.getByPlaceholder("Compartilhe uma novidade ou uma conquista").fill(postText);
  await page.getByRole("button", { name: "Publicar", exact: true }).click();

  const post = page.locator("article").filter({ hasText: postText });
  const photo = post.getByRole("img", { name: "Foto publicada por RH Local" });
  await expect(photo).toBeVisible();
  // A photo blocked by the Content-Security-Policy or missing from storage still has its box, but loads nothing.
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  await deletePost(page, post);
});
