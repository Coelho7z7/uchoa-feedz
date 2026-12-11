import { describe, expect, it } from "vitest";
import { generateTotpCode } from "./totp";

// The SHA-1 test vectors of RFC 6238 (secret "12345678901234567890"), cut to the 6 digits apps show.
const RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

describe("generateTotpCode", () => {
  it.each([
    [59, "287082"],
    [1111111109, "081804"],
    [1234567890, "005924"],
    [2000000000, "279037"],
  ])("matches the RFC code at %i seconds", (seconds, expectedCode) => {
    expect(generateTotpCode(RFC_SECRET, seconds * 1000)).toBe(expectedCode);
  });
});
