import { expect, test } from "@playwright/test";
import { LOCAL_HR_ACCOUNT, signInAsLocalHr, submitSignIn } from "./sign-in";

test("a visitor who is not signed in is sent to the login page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("a wrong password shows an error and keeps the person on the login page", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(LOCAL_HR_ACCOUNT.email);
  await page.getByLabel("Senha", { exact: true }).fill("senha-errada");
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page.getByText("E-mail ou senha incorretos.")).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("HR with a wrong authenticator code stays on the second step", async ({ page }) => {
  await submitSignIn(page, LOCAL_HR_ACCOUNT.email, LOCAL_HR_ACCOUNT.password);
  await expect(page).toHaveURL("/mfa");

  await page.getByLabel("Código do app").fill("000000");
  await page.getByRole("button", { name: "Confirmar" }).click();

  await expect(page.getByText("Código incorreto ou expirado.", { exact: false })).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL("/mfa");
});

test("HR signs in and lands on the Mural", async ({ page }) => {
  await signInAsLocalHr(page);
  await expect(page.getByRole("button", { name: /O que há de novo\?/ })).toBeVisible();
});
