// The public demo runs this same code against its own Supabase project, filled with fictional people and reset
// every hour (README → Demonstração). Only its build sets this variable.
export function isDemoSite() {
  return process.env.NEXT_PUBLIC_DEMO_SITE === "true";
}

export type DemoRole = "member" | "admin";

// Created by supabase/seed/demo-site-accounts.sql, which only runs on the demo and local databases. Everything here
// is public on purpose: anyone visiting the demo signs in with these accounts.
export const DEMO_PASSWORD = "uchoa-demo";

export const DEMO_ACCOUNTS: Record<DemoRole, { email: string; label: string; authenticatorKey?: string }> = {
  member: { email: "ana.001@demo.uchoa.local", label: "Entrar como colaboradora" },
  admin: { email: "camila.011@demo.uchoa.local", label: "Entrar como RH", authenticatorKey: "DEMOUCHOAFEEDZRH" },
};
