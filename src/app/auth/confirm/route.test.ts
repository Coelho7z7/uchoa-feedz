import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/auth/confirm/route";
import { redirectDestinationOf } from "@/test/redirect";

const verifyOtp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { verifyOtp } }) }));

function openEmailLink(query: string) {
  return GET(new NextRequest(`http://localhost:3000/auth/confirm?${query}`));
}

beforeEach(() => {
  verifyOtp.mockReset().mockResolvedValue({ error: null });
});

describe("GET /auth/confirm", () => {
  it("sends an invited person to the welcome page", async () => {
    expect(await redirectDestinationOf(openEmailLink("token_hash=abc&type=invite"))).toBe("/welcome");
    expect(verifyOtp).toHaveBeenCalledWith({ type: "invite", token_hash: "abc" });
  });

  it("sends a password reset link to the new password page", async () => {
    expect(await redirectDestinationOf(openEmailLink("token_hash=abc&type=recovery"))).toBe("/reset-password");
  });

  it.each(["type=invite", "token_hash=abc", "token_hash=abc&type=signup", "token_hash=abc&type=magiclink"])(
    "refuses the link %j without checking it",
    async (query) => {
      expect(await redirectDestinationOf(openEmailLink(query))).toBe("/login?error=invalid_link");
      expect(verifyOtp).not.toHaveBeenCalled();
    },
  );

  it("refuses an expired or already used link", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    verifyOtp.mockResolvedValue({ error: { code: "otp_expired" } });

    expect(await redirectDestinationOf(openEmailLink("token_hash=abc&type=invite"))).toBe("/login?error=invalid_link");
  });
});
