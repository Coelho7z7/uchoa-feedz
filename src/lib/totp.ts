import { createHmac } from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const TIME_STEP_SECONDS = 30;

function decodeBase32(encoded: string) {
  let bits = "";
  for (const character of encoded.replace(/=+$/, "").toUpperCase()) {
    const value = BASE32_ALPHABET.indexOf(character);
    if (value === -1) {
      throw new Error(`Invalid base32 character "${character}"`);
    }
    bits += value.toString(2).padStart(5, "0");
  }

  const byteCount = Math.floor(bits.length / 8);
  return Buffer.from(Array.from({ length: byteCount }, (_, index) => parseInt(bits.slice(index * 8, index * 8 + 8), 2)));
}

// The 6-digit code an authenticator app shows (RFC 6238), so tests and the demo's HR button can pass the second factor.
export function generateTotpCode(base32Secret: string, timestampInMilliseconds = Date.now()) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(timestampInMilliseconds / 1000 / TIME_STEP_SECONDS)));

  const hmac = createHmac("sha1", decodeBase32(base32Secret)).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const truncated = hmac.readUInt32BE(offset) & 0x7fffffff;

  return String(truncated % 1_000_000).padStart(6, "0");
}
