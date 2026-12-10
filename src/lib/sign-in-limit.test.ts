import { beforeEach, describe, expect, it, vi } from "vitest";
import { isOverSignInLimit } from "@/lib/sign-in-limit";

const requestHeaders = new Headers();
const addressLimiter = { limit: vi.fn() };
const emailLimiter = { limit: vi.fn() };

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => requestHeaders }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => ({
    env: { SIGN_IN_IP_RATE_LIMITER: addressLimiter, SIGN_IN_EMAIL_RATE_LIMITER: emailLimiter },
  }),
}));

beforeEach(() => {
  requestHeaders.set("cf-connecting-ip", "203.0.113.7");
  addressLimiter.limit.mockReset().mockResolvedValue({ success: true });
  emailLimiter.limit.mockReset().mockResolvedValue({ success: true });
});

describe("isOverSignInLimit", () => {
  it("skips the limits outside Cloudflare, where there is no visitor address", async () => {
    requestHeaders.delete("cf-connecting-ip");

    expect(await isOverSignInLimit("sign-in", "ana@uchoa.com")).toBe(false);
    expect(addressLimiter.limit).not.toHaveBeenCalled();
    expect(emailLimiter.limit).not.toHaveBeenCalled();
  });

  it("counts each action separately per address and per e-mail, whatever its capitalization", async () => {
    expect(await isOverSignInLimit("password-reset", "Ana@Uchoa.com")).toBe(false);

    expect(addressLimiter.limit).toHaveBeenCalledWith({ key: "password-reset:203.0.113.7" });
    expect(emailLimiter.limit).toHaveBeenCalledWith({ key: "password-reset:ana@uchoa.com" });
  });

  it("blocks once the address is over its limit", async () => {
    addressLimiter.limit.mockResolvedValue({ success: false });

    expect(await isOverSignInLimit("sign-in", "ana@uchoa.com")).toBe(true);
  });

  it("blocks once the e-mail is over its limit, even from a new address", async () => {
    emailLimiter.limit.mockResolvedValue({ success: false });

    expect(await isOverSignInLimit("sign-in", "ana@uchoa.com")).toBe(true);
  });
});
