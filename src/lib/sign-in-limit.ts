import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";

type RateLimiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

declare global {
  interface CloudflareEnv {
    SIGN_IN_IP_RATE_LIMITER: RateLimiter;
    SIGN_IN_EMAIL_RATE_LIMITER: RateLimiter;
  }
}

export const SIGN_IN_LIMIT_MESSAGE = "Muitas tentativas seguidas. Espere um minuto e tente de novo.";

// The app signs in through Supabase from the server, so Supabase sees the server's address and can't tell one visitor
// from another. These limits, set in wrangler.jsonc, slow down password guessing: per address, loose enough for a
// whole office behind one connection, and per e-mail, so guessing one person's password from many addresses is slow too.
export async function isOverSignInLimit(action: "sign-in" | "password-reset" | "second-factor", email: string) {
  const visitorAddress = (await headers()).get("cf-connecting-ip");

  // Only Cloudflare sends the visitor's address, so local development and the end-to-end tests run without limits.
  if (!visitorAddress) {
    return false;
  }

  const { env } = getCloudflareContext();
  const [addressLimit, emailLimit] = await Promise.all([
    env.SIGN_IN_IP_RATE_LIMITER.limit({ key: `${action}:${visitorAddress}` }),
    env.SIGN_IN_EMAIL_RATE_LIMITER.limit({ key: `${action}:${email.toLowerCase()}` }),
  ]);

  return !addressLimit.success || !emailLimit.success;
}
