import "server-only";
import { after } from "next/server";
import { insert, type Notification } from "./db";

/**
 * Alerts for staff and messages for guests.
 *
 * Every channel is optional and switched on by environment variables (see README → Alerts).
 * With none set, nothing leaves the server: each alert is saved to the `notifications`
 * table with status "skipped", so staff can still read it in Admin → Website & staff.
 *
 *   Email    RESEND_API_KEY, ALERT_FROM_EMAIL, STAFF_ALERT_EMAILS (comma separated)
 *   SMS      SEMAPHORE_API_KEY, SEMAPHORE_SENDER_NAME (optional), STAFF_ALERT_MOBILES (comma separated)
 *   Telegram TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
 */

const env = (k: string) => (process.env[k] ?? "").trim();
const listEnv = (k: string) => env(k).split(",").map((s) => s.trim()).filter(Boolean);

export const channels = () => ({
  email: !!(env("RESEND_API_KEY") && env("ALERT_FROM_EMAIL")),
  sms: !!env("SEMAPHORE_API_KEY"),
  telegram: !!(env("TELEGRAM_BOT_TOKEN") && env("TELEGRAM_CHAT_ID")),
  staffEmails: listEnv("STAFF_ALERT_EMAILS").length,
  staffMobiles: listEnv("STAFF_ALERT_MOBILES").length,
});

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const adminLink = (path: string) => `${site()}${path}`;

const isMobile = (v?: string | null) => !!v && /^(\+?63|0)9\d{9}$/.test(v.replace(/[\s-]/g, ""));
const toLocalMobile = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d.startsWith("63") ? `0${d.slice(2)}` : d;
};
const isEmail = (v?: string | null) => !!v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

async function withTimeout(p: Promise<Response>, ms = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await p;
  } finally {
    clearTimeout(t);
  }
}

async function sendEmail(to: string[], subject: string, text: string) {
  const r = await withTimeout(
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env("ALERT_FROM_EMAIL"), to, subject, text }),
    }),
  );
  if (!r.ok) throw new Error(`Email ${r.status}`);
}

async function sendSms(number: string, message: string) {
  const body = new URLSearchParams({ apikey: env("SEMAPHORE_API_KEY"), number, message: message.slice(0, 450) });
  if (env("SEMAPHORE_SENDER_NAME")) body.set("sendername", env("SEMAPHORE_SENDER_NAME"));
  const r = await withTimeout(fetch("https://api.semaphore.co/api/v4/messages", { method: "POST", body }));
  if (!r.ok) throw new Error(`SMS ${r.status}`);
}

async function sendTelegram(text: string) {
  const r = await withTimeout(
    fetch(`https://api.telegram.org/bot${env("TELEGRAM_BOT_TOKEN")}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env("TELEGRAM_CHAT_ID"), text, disable_web_page_preview: true }),
    }),
  );
  if (!r.ok) throw new Error(`Telegram ${r.status}`);
}

type Log = Omit<Notification, "id" | "createdAt">;
async function attempt(base: Omit<Log, "status" | "error">, run: () => Promise<void>) {
  let status: Notification["status"] = "sent";
  let error: string | null = null;
  try {
    await run();
  } catch (e) {
    status = "failed";
    error = e instanceof Error ? e.message.slice(0, 200) : "Unknown error";
  }
  await record({ ...base, status, error });
}
async function record(row: Log) {
  try {
    await insert("notifications", row);
  } catch (e) {
    console.error("[notify] could not save log", e);
  }
}

type Meta = { kind?: string; refId?: string };

/** Sends to every staff channel that is set up. Runs after the response, so guests never wait. */
export function notifyStaff(subject: string, lines: string[], meta: Meta = {}) {
  const body = lines.filter(Boolean).join("\n");
  after(() => deliverStaff(subject, body, meta));
}

export async function deliverStaff(subject: string, body: string, meta: Meta = {}) {
  const c = channels();
  const jobs: Promise<void>[] = [];
  const base = { audience: "staff" as const, subject, body, kind: meta.kind ?? null, refId: meta.refId ?? null };
  if (c.telegram) jobs.push(attempt({ ...base, channel: "telegram", to: "Telegram group" }, () => sendTelegram(`${subject}\n\n${body}`)));
  if (c.email && c.staffEmails) jobs.push(attempt({ ...base, channel: "email", to: listEnv("STAFF_ALERT_EMAILS").join(", ") }, () => sendEmail(listEnv("STAFF_ALERT_EMAILS"), subject, body)));
  if (c.sms && c.staffMobiles)
    for (const n of listEnv("STAFF_ALERT_MOBILES")) jobs.push(attempt({ ...base, channel: "sms", to: n }, () => sendSms(n, `${subject}\n${body}`)));
  if (!jobs.length) {
    console.log(`[notify] staff alert (no channel set up): ${subject}\n${body}`);
    jobs.push(record({ ...base, channel: "log", to: null, status: "skipped", error: "No alert channel set up yet" }));
  }
  await Promise.all(jobs);
}

/** Sends a short message to a guest by SMS (if the contact is a mobile number) and/or email. */
export function notifyGuest(to: { contact?: string | null; email?: string | null }, subject: string, message: string, meta: Meta = {}) {
  after(() => deliverGuest(to, subject, message, meta));
}

export async function deliverGuest(to: { contact?: string | null; email?: string | null }, subject: string, message: string, meta: Meta = {}) {
  const c = channels();
  const jobs: Promise<void>[] = [];
  const base = { audience: "guest" as const, subject, body: message, kind: meta.kind ?? null, refId: meta.refId ?? null };
  const mobile = isMobile(to.contact) ? toLocalMobile(to.contact!) : null;
  if (mobile && c.sms) jobs.push(attempt({ ...base, channel: "sms", to: mobile }, () => sendSms(mobile, message)));
  if (isEmail(to.email) && c.email) jobs.push(attempt({ ...base, channel: "email", to: to.email! }, () => sendEmail([to.email!], subject, message)));
  if (!jobs.length) {
    const why = !mobile && !isEmail(to.email) ? "Guest left no mobile number or email — reply on Messenger" : "SMS / email not set up yet — reply on Messenger or by phone";
    jobs.push(record({ ...base, channel: "log", to: mobile ?? to.email ?? to.contact ?? null, status: "skipped", error: why }));
  }
  await Promise.all(jobs);
  return jobs.length;
}
