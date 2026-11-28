"use server";

import { randomInt } from "crypto";
import { insert, list } from "@/lib/db";
import { getMember, normalizeMobile } from "@/lib/auth";
import { CAKE_FLAVOURS, CAKE_SIZES, PICKUP_TIMES, ROOMS, TIME_SLOTS } from "@/lib/content";
import { guardForm, markSent } from "@/lib/guard";
import { adminLink, notifyStaff } from "@/lib/notify";
import { dayLabel, fmtTime } from "@/lib/format";
import { langOf, tr } from "@/lib/i18n";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const values = (f: FormData) => Object.fromEntries([...f.entries()].filter(([k, v]) => typeof v === "string" && k !== "cf-turnstile-response").map(([k, v]) => [k, String(v)]));
const validMobile = (m: string) => /^09\d{9}$/.test(m);
const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const isClosedDay = (d: string) => new Date(`${d}T12:00:00+08:00`).getUTCDay() === 1;
const todayPH = () => new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(new Date(`${d}T12:00:00+08:00`).getTime() + n * 86400_000 + 8 * 3600_000).toISOString().slice(0, 10);
const THANKS: FormState = { ok: true, message: "Thanks!" };
const CONSENT = "Please tick the box to agree to our Privacy Policy.";
/** Translator for this form's language (the hidden _lang field). */
const translator = (f: FormData) => (en: string, vars?: Record<string, string | number>) => tr(langOf(f), en, vars);

export async function submitInquiry(_: FormState, f: FormData): Promise<FormState> {
  const g = await guardForm(f, "inquiry");
  if (g.bot) return THANKS;
  const t = translator(f);
  const topic = str(f, "topic", 40) || "General";
  const name = str(f, "name", 80);
  const contact = str(f, "contact", 120);
  const message = str(f, "message", 1500);
  const date = str(f, "date", 10);
  const guests = Number(str(f, "guests", 3)) || null;
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = t("Please enter your name.");
  if (contact.length < 5) errors.contact = t("Please enter a mobile number or Messenger name.");
  if (date && date < todayPH()) errors.date = t("Please choose today or a later date.");
  if (guests !== null && (guests < 1 || guests > 60)) errors.guests = t("Guests must be between 1 and 60.");
  if (f.get("consent") !== "on") errors.consent = t(CONSENT);
  if (g.error) errors.form = t(g.error);
  if (Object.keys(errors).length) return { errors, values: values(f) };
  const row = await insert("inquiries", { topic, name, contact, message, date: date || null, guests, source: str(f, "source") === "card" ? "card" : "website", status: "open" });
  await markSent("inquiry");
  notifyStaff(`New inquiry · ${topic}`, [`From: ${name} (${contact})`, date ? `Date: ${dayLabel(date)}` : "", guests ? `Guests: ${guests}` : "", message ? `Message: ${message}` : "", `Open: ${adminLink("/admin/inquiries")}`], { kind: "inquiry", refId: row.id });
  return { ok: true, message: t("Thank you, {name}! We received your message and will get back to you on Messenger or by phone.", { name: name.split(" ")[0] }) };
}

export async function requestBooking(_: FormState, f: FormData): Promise<FormState> {
  const g = await guardForm(f, "booking");
  if (g.bot) return THANKS;
  const t = translator(f);
  const room = str(f, "room", 20);
  const date = str(f, "date", 10);
  const time = str(f, "time", 5);
  const guests = Number(str(f, "guests", 3));
  const occasion = str(f, "occasion", 60);
  const name = str(f, "name", 80);
  const contact = str(f, "contact", 120);
  const email = str(f, "email", 120);
  const notes = str(f, "notes", 1000);
  const useVoucher = f.get("useVoucher") === "on";
  const r = ROOMS.find((x) => x.id === room);
  const errors: Record<string, string> = {};
  if (!r) errors.room = t("Please choose a room.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = t("Please choose a date.");
  else if (date < todayPH()) errors.date = t("Please choose today or a later date.");
  else if (isClosedDay(date)) errors.date = t("We’re closed on Mondays. Please pick another day (or message us for special occasions).");
  if (!(TIME_SLOTS as readonly string[]).includes(time)) errors.time = t("Please choose a time.");
  if (!guests || guests < 1) errors.guests = t("How many guests?");
  else if (r && guests > r.max) errors.guests = t("{room} fits up to {n} guests.", { room: r.short, n: r.max });
  if (name.length < 2) errors.name = t("Please enter your name.");
  if (contact.length < 5) errors.contact = t("Please enter a mobile number or Messenger name.");
  if (email && !validEmail(email)) errors.email = t("That email doesn’t look right.");
  if (f.get("consent") !== "on") errors.consent = t(CONSENT);
  if (g.error) errors.form = t(g.error);
  if (Object.keys(errors).length) return { errors, values: values(f) };

  const taken = await list("bookings", { eq: { room, date, time } });
  if (taken.some((b) => b.status === "confirmed")) return { errors: { time: t("That slot is already booked. Please pick another time.") }, values: values(f) };

  const member = await getMember();
  const row = await insert("bookings", { room, date, time, guests, occasion, name, contact, email: email || null, notes: notes || null, memberId: member?.id ?? null, useVoucher: !!member && useVoucher, status: "pending" });
  await markSent("booking");
  notifyStaff(`New room request · ${r!.short} · ${dayLabel(date)}`, [`${name} (${contact})${member ? " · Black Card member" : ""}`, `${dayLabel(date)} at ${fmtTime(time)} · ${guests} guests · ${occasion}`, notes ? `Notes: ${notes}` : "", `Confirm or decline: ${adminLink("/admin/reservations?f=pending")}`], { kind: "booking", refId: row.id });
  return { ok: true, message: t("Request sent! We’ll message you to confirm {room} on {date}.", { room: r!.short, date: new Date(`${date}T12:00:00+08:00`).toLocaleDateString(langOf(f) === "fil" ? "fil-PH" : "en-PH", { weekday: "short", month: "short", day: "numeric" }) }) };
}

export async function applyBlackCard(_: FormState, f: FormData): Promise<FormState> {
  const g = await guardForm(f, "apply");
  if (g.bot) return THANKS;
  const t = translator(f);
  const name = str(f, "name", 80);
  const mobile = normalizeMobile(str(f, "mobile", 20));
  const email = str(f, "email", 120);
  const birthday = str(f, "birthday", 5);
  const payment = str(f, "payment", 10) as "cash" | "card" | "bank";
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = t("Please enter your full name.");
  if (!validMobile(mobile)) errors.mobile = t("Use an 11-digit mobile number, e.g. 0917 123 4567.");
  if (email && !validEmail(email)) errors.email = t("That email doesn’t look right.");
  if (birthday && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(birthday)) errors.birthday = t("Choose your birth month and day.");
  if (!["cash", "card", "bank"].includes(payment)) errors.payment = t("Choose how you’ll pay.");
  if (f.get("agree") !== "on") errors.agree = t("Please agree to the Privacy Policy so we can contact you.");
  if (g.error) errors.form = t(g.error);
  if (Object.keys(errors).length) return { errors, values: values(f) };
  const existing = await list("applications", { eq: { mobile, status: "new" } });
  if (!existing.length) {
    const row = await insert("applications", { name, mobile, email: email || null, birthday: birthday || null, payment, source: "website", status: "new" });
    await markSent("apply");
    notifyStaff(`New Black Card application · ${name}`, [`Mobile: ${mobile}`, email ? `Email: ${email}` : "", `Will pay by: ${payment === "bank" ? "bank transfer" : payment}`, `Approve: ${adminLink("/admin/members")}`], { kind: "application", refId: row.id });
  }
  return { ok: true, message: t("Thank you, {name}! Your Black Card application is in. Our team will contact you at {mobile} to complete your ₱2,200 payment and activate your digital card.", { name: name.split(" ")[0], mobile }) };
}

/* ---------- whole-cake pre-order ---------- */
const REF_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newRef = () => `ICH-${Array.from({ length: 4 }, () => REF_CHARS[randomInt(REF_CHARS.length)]).join("")}`;

export async function placeCakeOrder(_: FormState, f: FormData): Promise<FormState> {
  const g = await guardForm(f, "order");
  if (g.bot) return THANKS;
  const t = translator(f);
  const size = str(f, "size", 10);
  const item = str(f, "item", 80);
  const qty = Number(str(f, "qty", 2));
  const pickupDate = str(f, "pickupDate", 10);
  const pickupTime = str(f, "pickupTime", 5);
  const dedication = str(f, "dedication", 60);
  const name = str(f, "name", 80);
  const mobile = normalizeMobile(str(f, "mobile", 20));
  const email = str(f, "email", 120);
  const notes = str(f, "notes", 600);
  const sz = CAKE_SIZES.find((s) => s.id === size);
  const errors: Record<string, string> = {};
  const earliest = addDays(todayPH(), 1);
  if (!sz) errors.size = t("Choose a whole cake or an assorted box.");
  if (size === "whole" && !CAKE_FLAVOURS.includes(item)) errors.item = t("Choose a flavour.");
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) errors.qty = t("Order between 1 and 20.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)) errors.pickupDate = t("Choose a pickup date.");
  else if (pickupDate < earliest) errors.pickupDate = t("Please order at least one day ahead.");
  else if (isClosedDay(pickupDate)) errors.pickupDate = t("We’re closed on Mondays. Please pick another day.");
  if (!PICKUP_TIMES.includes(pickupTime)) errors.pickupTime = t("Choose a pickup time.");
  if (name.length < 2) errors.name = t("Please enter your name.");
  if (!validMobile(mobile)) errors.mobile = t("Use an 11-digit mobile number, e.g. 0917 123 4567.");
  if (email && !validEmail(email)) errors.email = t("That email doesn’t look right.");
  if (f.get("consent") !== "on") errors.consent = t(CONSENT);
  if (g.error) errors.form = t(g.error);
  if (Object.keys(errors).length) return { errors, values: values(f) };

  const what = size === "whole" ? `${item} (whole cake)` : sz!.label;
  const row = await insert("orders", { ref: newRef(), item: size === "whole" ? item : sz!.label, size: size as "whole" | "box4" | "box8", qty, pickupDate, pickupTime, dedication: dedication || null, name, mobile, email: email || null, notes: notes || null, price: null, status: "new" });
  await markSent("order");
  notifyStaff(`New cake order ${row.ref} · ${dayLabel(pickupDate)}`, [`${qty} × ${what}`, `Pickup: ${dayLabel(pickupDate)} at ${fmtTime(pickupTime)}`, dedication ? `Dedication: “${dedication}”` : "", `${name} · ${mobile}`, notes ? `Notes: ${notes}` : "", `Confirm & set price: ${adminLink("/admin/orders")}`], { kind: "order", refId: row.id });
  return { ok: true, message: t("Thank you, {name}! Your order number is {ref}. We’ll text or message you at {mobile} to confirm the price and payment before we bake.", { name: name.split(" ")[0], ref: row.ref, mobile }) };
}
