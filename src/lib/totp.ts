import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "crypto";

/**
 * 2-step sign-in codes (TOTP, RFC 6238): the 6-digit codes shown by Google Authenticator,
 * Microsoft Authenticator, Authy and similar free apps. No outside service is needed.
 */
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newTotpSecret() {
  const bytes = randomBytes(20);
  let bits = "";
  for (const b of bytes) bits += b.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)];
  return out;
}

function decode(secret: string) {
  let bits = "";
  for (const c of secret.replace(/=+$/, "").toUpperCase()) {
    const v = B32.indexOf(c);
    if (v < 0) continue;
    bits += v.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function codeAt(secret: string, step: number) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", decode(secret)).update(msg).digest();
  const o = h[h.length - 1] & 0xf;
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/** Accepts the current code and the ones just before/after it (phones' clocks drift a little). */
export function verifyTotp(secret: string, code: string, now = Date.now()) {
  const c = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return false;
  const step = Math.floor(now / 30_000);
  return [-1, 0, 1].some((d) => {
    const want = Buffer.from(codeAt(secret, step + d));
    return timingSafeEqual(want, Buffer.from(c));
  });
}

export function totpUri(secret: string, account: string) {
  return `otpauth://totp/${encodeURIComponent(`Iligan Cheesecake House:${account}`)}?secret=${secret}&issuer=${encodeURIComponent("Iligan Cheesecake House")}&digits=6&period=30`;
}
