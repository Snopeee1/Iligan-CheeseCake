import "server-only";
import { list, type Member } from "./db";
import { deliverGuest } from "./notify";
import { fmtDate } from "./format";

/**
 * Black Card renewal reminders. A member gets at most one message per stage per card year:
 *   renewal-30   30 days or less before the card expires
 *   renewal-7    7 days or less before
 *   renewal-exp  in the first 14 days after it expired
 */
export type Stage = "renewal-30" | "renewal-7" | "renewal-exp";

const DAY = 86400_000;
export function stageFor(m: Member, now = Date.now()): Stage | null {
  if (m.status !== "active") return null;
  const left = (new Date(m.expiresAt).getTime() - now) / DAY;
  if (left <= 0) return left > -14 ? "renewal-exp" : null;
  if (left <= 7) return "renewal-7";
  if (left <= 30) return "renewal-30";
  return null;
}

export function reminderText(m: Member, stage: Stage) {
  const first = m.name.split(" ")[0];
  const when = fmtDate(m.expiresAt, { day: "numeric", month: "long", year: "numeric" });
  if (stage === "renewal-exp") return `Hi ${first}! Your ICH Black Card (${m.cardNo}) expired on ${when}. Renew at the counter for ₱2,200 to get 3 fresh ₱400 vouchers and all your member perks again. – Iligan Cheesecake House`;
  return `Hi ${first}! Your ICH Black Card (${m.cardNo}) expires on ${when}. Renew at the counter for ₱2,200 to keep your member discounts and get 3 fresh ₱400 vouchers. – Iligan Cheesecake House`;
}

const tag = (stage: Stage, m: Member) => `${stage}:${m.expiresAt.slice(0, 10)}`;

/** Sends every reminder that is due and hasn't been sent yet. Safe to run as often as you like. */
export async function runRenewalReminders(now = Date.now()) {
  const [members, sent] = await Promise.all([list("members"), list("notifications", { eq: { audience: "guest" } })]);
  // sent = done; a skipped or failed try is retried after a day (e.g. once SMS is set up)
  const done = new Set(sent.filter((n) => n.kind?.startsWith("renewal-") && (n.status === "sent" || now - new Date(n.createdAt).getTime() < DAY)).map((n) => `${n.refId}|${n.kind}`));
  let count = 0;
  for (const m of members) {
    const stage = stageFor(m, now);
    if (!stage || done.has(`${m.id}|${tag(stage, m)}`)) continue;
    await deliverGuest({ contact: m.mobile, email: m.email }, "Your ICH Black Card is due for renewal", reminderText(m, stage), { kind: tag(stage, m), refId: m.id });
    count++;
  }
  return count;
}

/** Sends one reminder right now (staff pressed "Remind"). */
export async function remindNow(m: Member) {
  const stage = stageFor(m) ?? "renewal-30";
  return deliverGuest({ contact: m.mobile, email: m.email }, "Your ICH Black Card is due for renewal", reminderText(m, stage), { kind: tag(stage, m), refId: m.id });
}
