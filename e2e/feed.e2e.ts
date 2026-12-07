import { expect, test } from "@playwright/test";
import { signInAsLocalHr, uniqueText } from "./sign-in";

test("publish a post, comment, react and delete it", async ({ page }) => {
  const postText = uniqueText("Publicação de teste");
  const commentText = uniqueText("Comentário de teste");

  await signInAsLocalHr(page);

  await page.getByRole("button", { name: /O que há de novo\?/ }).click();
  await page.getByPlaceholder("Compartilhe uma novidade ou uma conquista").fill(postText);
  await page.getByRole("button", { name: "Publicar", exact: true }).click();

  const post = page.locator("article").filter({ hasText: postText });
  await expect(post).toBeVisible();

  await post.getByRole("button", { name: "Comentar" }).click();
  await post.getByPlaceholder("Escreva um comentário").fill(commentText);
  await post.getByRole("button", { name: "Enviar comentário" }).click();
  await expect(post.getByText(commentText)).toBeVisible();

  await post.getByRole("button", { name: "Reagir" }).click();
  await page.getByRole("menuitemcheckbox", { name: /Aplaudir/ }).click();
  await expect(post.getByRole("button", { name: /^Aplaudir \(1\)/ })).toBeVisible();

  await post.getByRole("button", { name: "Opções da publicação" }).click();
  await page.getByRole("menuitem", { name: "Excluir publicação" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(post).toHaveCount(0);

  // The post is gone for good, not only hidden until the next load.
  await page.reload();
  await expect(page.getByText(postText)).toHaveCount(0);
});
