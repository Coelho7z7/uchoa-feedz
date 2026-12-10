import { expect, type Locator, type Page } from "@playwright/test";
import { generateTotpCode } from "../src/test/totp";

// Created by supabase/seed/local-hr-account.sql; it only exists in the local database.
export const LOCAL_HR_ACCOUNT = {
  email: "rh@demo.uchoa.local",
  password: "uchoa-local",
  authenticatorKey: "JBSWY3DPEHPK3PXP",
};

export async function submitSignIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

export async function signIn(page: Page, email: string, password: string) {
  await submitSignIn(page, email, password);
  await expect(page).toHaveURL("/");
}

// HR also types the authenticator app's code, which the test computes from the seeded key.
export async function signInAsLocalHr(page: Page) {
  await submitSignIn(page, LOCAL_HR_ACCOUNT.email, LOCAL_HR_ACCOUNT.password);
  await expect(page).toHaveURL("/mfa");
  await page.getByLabel("Código do app").fill(generateTotpCode(LOCAL_HR_ACCOUNT.authenticatorKey));
  await page.getByRole("button", { name: "Confirmar" }).click();
  await expect(page).toHaveURL("/");
}

// Below Tailwind's sm breakpoint the Mural hides the composer behind the floating "Publicar" button.
export async function openComposer(page: Page) {
  const isPhone = (page.viewportSize()?.width ?? 0) < 640;
  if (isPhone) {
    await page.getByRole("link", { name: "Publicar" }).click();
    return;
  }
  await page.getByRole("button", { name: /O que há de novo\?/ }).click();
}

export async function deletePost(page: Page, post: Locator) {
  await post.getByRole("button", { name: "Opções da publicação" }).click();
  await page.getByRole("menuitem", { name: "Excluir publicação" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(post).toHaveCount(0);
}

// A real 1x1 PNG: the app checks the first bytes of a post photo and redraws an avatar on a canvas.
export const TEST_PHOTO = {
  name: "foto.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  ),
};

// Each run writes its own text, so a run never matches what an earlier run left in the local database.
export function uniqueText(prefix: string) {
  return `${prefix} ${Date.now().toString(36)}`;
}
