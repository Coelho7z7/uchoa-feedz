import { expect, type Page } from "@playwright/test";

// Created by supabase/seed/local-hr-account.sql; it only exists in the local database.
export const LOCAL_HR_ACCOUNT = { email: "rh@demo.uchoa.local", password: "uchoa-local" };

export async function signInAsLocalHr(page: Page) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(LOCAL_HR_ACCOUNT.email);
  await page.getByLabel("Senha", { exact: true }).fill(LOCAL_HR_ACCOUNT.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/");
}

// Each run writes its own text, so a run never matches what an earlier run left in the local database.
export function uniqueText(prefix: string) {
  return `${prefix} ${Date.now().toString(36)}`;
}
