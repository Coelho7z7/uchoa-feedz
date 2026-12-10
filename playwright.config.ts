import { defineConfig, devices } from "@playwright/test";

// The tests only ever talk to the local Supabase started with `npx supabase start`. These are the
// default keys every local Supabase uses, and they override whatever .env.local holds.
const LOCAL_SUPABASE_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH",
  SUPABASE_SECRET_KEY: "sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz",
};

export default defineConfig({
  testDir: "./e2e",
  testMatch: "*.e2e.ts",
  // Every test signs in as the same local HR account, so they run one at a time.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
  },
  // Most people open the app on their phones, so every test also runs at a phone's size and with touch.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // A production build, so the tests also cover what dev mode hides (the CSP, for example).
    command: "npx next build && npx next start --port 3100",
    url: "http://localhost:3100/login",
    env: LOCAL_SUPABASE_ENV,
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
