"use server";

import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { randomInt } from "crypto";
import { findOne, insert, list, update } from "@/lib/db";
import { channels, deliverGuest } from "@/lib/notify";
import { clearFailures, endSession, getMember, hashSecret, memberQrPayload, normalizeMobile, recordFailure, startSession, throttled, verifySecret } from "@/lib/auth";

export type AuthState = { error?: string; ok?: boolean; message?: string };

const safeNext = (n: unknown, fallback: string) => {
  const s = String(n ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
};

export async function memberLogin(_: AuthState, f: FormData): Promise<AuthState> {
  const raw = String(f.get("id") ?? "").trim();
  const pin = String(f.get("pin") ?? "").trim();
  if (!raw || !/^\d{4,6}$/.test(pin)) return { error: "Enter your mobile number (or card number) and your 4-digit PIN." };
  const isCard = /^ich/i.test(raw) || /^\d{1,4}$/.test(raw);
  const key = `m:${raw.toLowerCase()}`;
  if (throttled(key)) return { error: "Too many tries. Please wait 15 minutes, or ask our staff to reset your PIN." };
  const member = isCard
    ? await findOne("members", { cardNo: `ICH-BC-${raw.replace(/\D/g, "").padStart(4, "0")}` })
    : await findOne("members", { mobile: normalizeMobile(raw) });
  if (!member || member.status !== "active" || !verifySecret(pin, member.pinHash)) {
    recordFailure(key);
    return { error: "That number and PIN don’t match. Please try again." };
  }
  clearFailures(key);
  await startSession(member.id, "member");
  redirect(safeNext(f.get("next"), "/account"));
}

export async function memberLogout() {
  await endSession("member");
  redirect("/account/login");
}

/** Fresh rotating QR (SVG) for the signed-in member. */
export async function myQr(): Promise<{ svg: string; at: number } | null> {
  const m = await getMember();
  if (!m) return null;
  const svg = await QRCode.toString(memberQrPayload(m.cardNo), { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#14110F", light: "#FFFFFF" } });
  return { svg, at: Date.now() };
}

export async function changePin(_: AuthState, f: FormData): Promise<AuthState> {
  const m = await getMember();
  if (!m) redirect("/account/login");
  const current = String(f.get("current") ?? "");
  const next = String(f.get("next") ?? "");
  const confirm = String(f.get("confirm") ?? "");
  if (!verifySecret(current, m.pinHash)) return { error: "Your current PIN is not correct." };
  if (!/^\d{4}$/.test(next)) return { error: "Your new PIN must be 4 digits." };
  if (/^(\d)\1{3}$/.test(next) || ["1234", "4321", "0000"].includes(next)) return { error: "Please choose a PIN that’s harder to guess." };
  if (next !== confirm) return { error: "The new PINs don’t match." };
  await update("members", m.id, { pinHash: hashSecret(next) });
  return { ok: true, message: "Your PIN has been changed." };
}

export async function updateProfile(_: AuthState, f: FormData): Promise<AuthState> {
  const m = await getMember();
  if (!m) redirect("/account/login");
  const email = String(f.get("email") ?? "").trim().slice(0, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn’t look right." };
  await update("members", m.id, { email: email || null });
  return { ok: true, message: "Saved." };
}

/* ---------- forgot PIN: a 6-digit code by text message ---------- */
async function findMember(raw: string) {
  const isCard = /^ich/i.test(raw) || /^\d{1,4}$/.test(raw);
  return isCard ? findOne("members", { cardNo: `ICH-BC-${raw.replace(/\D/g, "").padStart(4, "0")}` }) : findOne("members", { mobile: normalizeMobile(raw) });
}
const SENT = "If that number has an active Black Card, we’ve texted a 6-digit code to it. It works for 10 minutes.";

export async function requestPinCode(_: AuthState, f: FormData): Promise<AuthState> {
  const raw = String(f.get("id") ?? "").trim();
  if (!raw) return { error: "Enter your mobile number or card number." };
  if (!channels().sms) return { error: "Text codes aren’t switched on yet. Please ask our staff at the counter or message us on Messenger to reset your PIN." };
  const key = `reset:${raw.toLowerCase()}`;
  if (throttled(key)) return { error: "Too many tries. Please wait 15 minutes." };
  recordFailure(key); // counts every request: 5 per 15 minutes
  const m = await findMember(raw);
  if (!m || m.status !== "active") return { ok: true, message: SENT };
  const recent = (await list("pin_resets", { eq: { memberId: m.id } })).filter((r) => Date.now() - new Date(r.createdAt).getTime() < 3600_000);
  if (recent.length >= 3) return { ok: true, message: SENT };
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await insert("pin_resets", { memberId: m.id, codeHash: hashSecret(code), expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(), attempts: 0, used: false });
  await deliverGuest({ contact: m.mobile }, "Your PIN reset code", `Iligan Cheesecake House: your Black Card PIN reset code is ${code}. It works for 10 minutes. Never share this code.`, { kind: "pin-code", refId: m.id });
  return { ok: true, message: SENT };
}

export async function resetPinWithCode(_: AuthState, f: FormData): Promise<AuthState> {
  const raw = String(f.get("id") ?? "").trim();
  const code = String(f.get("code") ?? "").replace(/\s/g, "");
  const next = String(f.get("next") ?? "");
  const confirm = String(f.get("confirm") ?? "");
  if (!/^\d{6}$/.test(code)) return { error: "Enter the 6-digit code from the text message." };
  if (!/^\d{4}$/.test(next)) return { error: "Your new PIN must be 4 digits." };
  if (/^(\d)\1{3}$/.test(next) || ["1234", "4321", "0000"].includes(next)) return { error: "Please choose a PIN that’s harder to guess." };
  if (next !== confirm) return { error: "The new PINs don’t match." };
  const m = await findMember(raw);
  const wrong = { error: "That code isn’t right or has expired. Ask for a new code." };
  if (!m || m.status !== "active") return wrong;
  const resets = (await list("pin_resets", { eq: { memberId: m.id, used: false } }))
    .filter((r) => new Date(r.expiresAt).getTime() > Date.now() && r.attempts < 5)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const r = resets[0];
  if (!r) return wrong;
  if (!verifySecret(code, r.codeHash)) {
    await update("pin_resets", r.id, { attempts: r.attempts + 1 });
    return wrong;
  }
  await update("pin_resets", r.id, { used: true });
  await update("members", m.id, { pinHash: hashSecret(next) });
  clearFailures(`m:${raw.toLowerCase()}`);
  await startSession(m.id, "member");
  redirect("/account");
}
