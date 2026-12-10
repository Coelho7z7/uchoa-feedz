import { afterEach, describe, expect, it, vi } from "vitest";
import { buildContentSecurityPolicy } from "@/lib/content-security-policy";

function directivesOf(policy: string) {
  return new Map(policy.split("; ").map((directive) => [directive.split(" ")[0], directive]));
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("buildContentSecurityPolicy", () => {
  it("runs only the scripts carrying the request's nonce and allows Supabase with its realtime socket", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NODE_ENV", "production");

    const directives = directivesOf(buildContentSecurityPolicy("n0nce"));

    expect(directives.get("script-src")).toBe("script-src 'self' 'nonce-n0nce' 'strict-dynamic'");
    expect(directives.get("connect-src")).toBe("connect-src 'self' https://abc.supabase.co wss://abc.supabase.co");
    expect(directives.get("img-src")).toBe("img-src 'self' blob: data: https://abc.supabase.co");
    expect(directives.get("frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directives.get("object-src")).toBe("object-src 'none'");
  });

  it("allows eval only in development", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NODE_ENV", "development");

    const directives = directivesOf(buildContentSecurityPolicy("n0nce"));

    expect(directives.get("script-src")).toContain("'unsafe-eval'");
    expect(directives.get("connect-src")).toContain("ws://127.0.0.1:54321");
  });
});
