"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { randomBytes, randomInt } from "crypto";
import QRCode from "qrcode";
import { get, insert, list, remove, update, upsert, type Booking, type Order, type Staff } from "@/lib/db";
import { getStaff, hashSecret } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { newTotpSecret, totpUri, verifyTotp } from "@/lib/totp";
import { savePhoto } from "@/lib/storage";
import { notifyGuest } from "@/lib/notify";
import { runDailyJobs } from "@/lib/daily";
import { getAllItems } from "@/lib/menu";
import { CAKE_FLAVOURS, CAKE_SIZES, MENU, PICKUP_TIMES, ROOMS, TIME_SLOTS, biz, slug } from "@/lib/content";
import { dayLabel, fmtTime } from "@/lib/format";
import type { Result } from "./admin";

async function staff() {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  return s;
}
async function owner() {
  const s = await staff();
  return s.role === "owner" ? s : null;
}
const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const todayPH = () => new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
const isMonday = (d: string) => new Date(`${d}T12:00:00+08:00`).getUTCDay() === 1;
const SOURCES = ["phone", "messenger", "walk-in", "website"] as const;
type Source = (typeof SOURCES)[number];
const srcOf = (f: FormData): Source => (SOURCES as readonly string[]).includes(str(f, "source")) ? (str(f, "source") as Source) : "phone";

/* ---------- staff accounts (owner) ---------- */
const tempPassword = () => randomBytes(9).toString("base64url");

export async function resetStaffPassword(id: string): Promise<Result> {
  const me = await owner();
  if (!me) return { error: "Only the owner can reset staff passwords." };
  const s = await get("staff", id);
  if (!s) return { error: "Account not found." };
  const pw = tempPassword();
  await update("staff", id, { passwordHash: hashSecret(pw) });
  await logAudit(me, "Reset a staff password", `${s.name} (${s.email})`);
  return { ok: true, message: `New temporary password for ${s.name}. Give it to them privately; they should change it after signing in.`, data: { password: pw, name: s.name } };
}

export async function setStaffDisabled(id: string, disabled: boolean): Promise<Result> {
  const me = await owner();
  if (!me) return { error: "Only the owner can change staff accounts." };
  if (id === me.id) return { error: "You can’t turn off your own account." };
  const s = await get("staff", id);
  if (!s) return { error: "Account not found." };
  if (disabled && s.role === "owner") {
    const owners = (await list("staff", { eq: { role: "owner" } })).filter((x) => !x.disabled);
    if (owners.length <= 1) return { error: "There must always be at least one active owner." };
  }
  await update("staff", id, { disabled });
  await logAudit(me, disabled ? "Turned off a staff account" : "Turned a staff account back on", `${s.name} (${s.email})`);
  refresh();
  return { ok: true, message: disabled ? `${s.name} can no longer sign in.` : `${s.name} can sign in again.` };
}

/* ---------- 2-step sign-in ---------- */
export async function beginTwoStep(): Promise<Result> {
  const me = await staff();
  const secret = newTotpSecret();
  const svg = await QRCode.toString(totpUri(secret, me.email), { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  return { ok: true, data: { secret, svg } };
}
export async function confirmTwoStep(secret: string, code: string): Promise<Result> {
  const me = await staff();
  if (!/^[A-Z2-7]{32}$/.test(secret)) return { error: "Something went wrong. Please start again." };
  if (!verifyTotp(secret, code)) return { error: "That code isn’t right. Type the 6 digits your app shows now." };
  await update("staff", me.id, { totpSecret: secret });
  await logAudit(me, "Turned on 2-step sign-in");
  refresh();
  return { ok: true, message: "2-step sign-in is on. You’ll need a code from your app each time you sign in." };
}
export async function turnOffTwoStep(code: string): Promise<Result> {
  const me = await staff();
  if (!me.totpSecret) return { ok: true };
  if (!verifyTotp(me.totpSecret, code)) return { error: "That code isn’t right." };
  await update("staff", me.id, { totpSecret: null });
  await logAudit(me, "Turned off 2-step sign-in");
  refresh();
  return { ok: true, message: "2-step sign-in is off." };
}
export async function clearStaffTwoStep(id: string): Promise<Result> {
  const me = await owner();
  if (!me) return { error: "Only the owner can do this." };
  const s = await get("staff", id);
  if (!s) return { error: "Account not found." };
  await update("staff", id, { totpSecret: null });
  await logAudit(me, "Removed 2-step sign-in (lost phone)", `${s.name} (${s.email})`);
  refresh();
  return { ok: true, message: `2-step sign-in removed for ${s.name}. They can turn it on again with their new phone.` };
}

/* ---------- bookings: add (phone / Messenger / walk-in) and edit ---------- */
export async function saveBooking(_: Result, f: FormData): Promise<Result> {
  const me = await staff();
  const id = str(f, "id", 60);
  const old = id ? await get("bookings", id) : null;
  if (id && !old) return { error: "Booking not found." };
  const room = str(f, "room", 20);
  const date = str(f, "date", 10);
  const time = str(f, "time", 5);
  const guests = Number(str(f, "guests", 3));
  const r = ROOMS.find((x) => x.id === room);
  if (!r) return { error: "Choose a room." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Choose a date." };
  if (!old && date < todayPH()) return { error: "The date has already passed." };
  if (!(TIME_SLOTS as readonly string[]).includes(time)) return { error: "Choose a start time." };
  if (!Number.isInteger(guests) || guests < 1 || guests > r.max) return { error: `${r.short} fits 1 to ${r.max} guests.` };
  const name = str(f, "name", 80);
  const contact = str(f, "contact", 120);
  if (name.length < 2) return { error: "Enter the guest’s name." };
  if (contact.length < 5) return { error: "Enter a mobile number or Messenger name." };
  const email = str(f, "email", 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn’t look right." };
  const status = old ? old.status : str(f, "status") === "pending" ? "pending" : "confirmed";
  if (status === "confirmed") {
    const clash = (await list("bookings", { eq: { room, date, time, status: "confirmed" } })).filter((b) => b.id !== id);
    if (clash.length) return { error: `${r.short} is already booked on ${dayLabel(date)} at ${fmtTime(time)}.` };
  }
  const row = {
    room,
    date,
    time,
    guests,
    occasion: str(f, "occasion", 60) || "Other",
    name,
    contact,
    email: email || null,
    notes: str(f, "notes", 1000) || null,
    staffNote: str(f, "staffNote", 500) || null,
  };
  const when = `${dayLabel(date)} at ${fmtTime(time)}`;
  if (old) {
    await update("bookings", old.id, row);
    const moved = old.date !== date || old.time !== time || old.room !== room;
    const what = [moved ? `${old.room} ${old.date} ${old.time} → ${room} ${date} ${time}` : null, old.guests !== guests ? `guests ${old.guests} → ${guests}` : null].filter(Boolean).join(", ");
    await logAudit(me, "Edited a booking", `${name}${what ? ` · ${what}` : ""}`);
    if (moved && old.status === "confirmed" && f.get("notify") === "on")
      notifyGuest({ contact, email }, "Your VIP Room booking was changed", `Iligan Cheesecake House: your booking is now ${r.short} on ${when} for ${guests} guests. Questions? Call ${biz.phone}.`, { kind: "booking-changed", refId: old.id });
    refresh();
    return { ok: true, message: moved && old.status === "confirmed" && f.get("notify") === "on" ? "Saved. The guest is being told about the change." : "Saved." };
  }
  const b = await insert("bookings", { ...row, memberId: null, useVoucher: false, source: srcOf(f), status: status as Booking["status"] });
  await logAudit(me, "Added a booking", `${name} · ${r.short} · ${date} ${time} · from ${srcOf(f)}`);
  if (status === "confirmed" && f.get("notify") === "on")
    notifyGuest({ contact, email }, "Your VIP Room booking is confirmed", `Iligan Cheesecake House: your ${r.short} booking on ${when} for ${guests} guests is CONFIRMED. See you! Questions? Call ${biz.phone}.`, { kind: "booking-confirmed", refId: b.id });
  refresh();
  return { ok: true, message: `Booking added for ${name}.` };
}

/* ---------- cake orders: add and edit ---------- */
const REF_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newRef = () => `ICH-${Array.from({ length: 4 }, () => REF_CHARS[randomInt(REF_CHARS.length)]).join("")}`;

export async function saveOrder(_: Result, f: FormData): Promise<Result> {
  const me = await staff();
  const id = str(f, "id", 60);
  const old = id ? await get("orders", id) : null;
  if (id && !old) return { error: "Order not found." };
  const size = str(f, "size", 10) as Order["size"];
  const sz = CAKE_SIZES.find((s) => s.id === size);
  if (!sz) return { error: "Choose a whole cake or an assorted box." };
  const item = size === "whole" ? str(f, "item", 80) : sz.label;
  if (size === "whole" && !CAKE_FLAVOURS.includes(item)) return { error: "Choose a flavour." };
  const qty = Number(str(f, "qty", 2));
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) return { error: "Quantity must be 1 to 20." };
  const pickupDate = str(f, "pickupDate", 10);
  const pickupTime = str(f, "pickupTime", 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)) return { error: "Choose a pickup date." };
  if (!old && pickupDate < todayPH()) return { error: "The pickup date has already passed." };
  if (isMonday(pickupDate) && f.get("allowMonday") !== "on") return { error: "That’s a Monday (closed). Tick “special opening” if you’re open that day." };
  if (!PICKUP_TIMES.includes(pickupTime)) return { error: "Choose a pickup time." };
  const name = str(f, "name", 80);
  const mobile = str(f, "mobile", 20).replace(/\D/g, "");
  if (name.length < 2) return { error: "Enter the guest’s name." };
  if (!/^09\d{9}$/.test(mobile)) return { error: "Enter an 11-digit mobile number, e.g. 09171234567." };
  const email = str(f, "email", 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn’t look right." };
  const rawPrice = str(f, "price", 10).replace(/[,₱\s]/g, "");
  const price = rawPrice === "" ? null : Number(rawPrice);
  if (price !== null && (!Number.isInteger(price) || price <= 0 || price > 500000)) return { error: "Price must be whole pesos." };
  const row = { item, size, qty, pickupDate, pickupTime, dedication: str(f, "dedication", 60) || null, name, mobile, email: email || null, notes: str(f, "notes", 600) || null, staffNote: str(f, "staffNote", 500) || null, price };
  const pickup = `${dayLabel(pickupDate)} at ${fmtTime(pickupTime)}`;
  if (old) {
    await update("orders", old.id, row);
    const moved = old.pickupDate !== pickupDate || old.pickupTime !== pickupTime;
    await logAudit(me, "Edited a cake order", `${old.ref}${moved ? ` · pickup ${old.pickupDate} ${old.pickupTime} → ${pickupDate} ${pickupTime}` : ""}${old.price !== price ? ` · price ${old.price ?? "—"} → ${price ?? "—"}` : ""}`);
    if (moved && ["confirmed", "ready"].includes(old.status) && f.get("notify") === "on")
      notifyGuest({ contact: mobile, email }, `Cake order ${old.ref}`, `Iligan Cheesecake House: the pickup for your cake order ${old.ref} is now ${pickup}. Thank you!`, { kind: "order-changed", refId: old.id });
    refresh();
    return { ok: true, message: moved && ["confirmed", "ready"].includes(old.status) && f.get("notify") === "on" ? "Saved. The guest is being told about the change." : "Saved." };
  }
  const confirmed = str(f, "status") === "confirmed";
  if (confirmed && price === null) return { error: "Enter the price to add it as confirmed (or leave it as a new order)." };
  const o = await insert("orders", { ...row, ref: newRef(), source: srcOf(f), status: confirmed ? "confirmed" : "new" });
  await logAudit(me, "Added a cake order", `${o.ref} · ${qty} × ${item} · ${pickupDate} · from ${srcOf(f)}`);
  if (confirmed && f.get("notify") === "on")
    notifyGuest({ contact: mobile, email }, `Cake order ${o.ref}`, `Iligan Cheesecake House: your cake order ${o.ref} (${qty} × ${item}) is CONFIRMED. Total ₱${price!.toLocaleString("en-PH")}. Pickup ${pickup}. Thank you!`, { kind: "order-confirmed", refId: o.id });
  refresh();
  return { ok: true, message: `Order ${o.ref} added.` };
}

/* ---------- menu: new items and photos ---------- */
export async function addMenuItem(_: Result, f: FormData): Promise<Result> {
  const me = await staff();
  const categoryId = str(f, "categoryId", 60);
  const c = MENU.find((x) => x.id === categoryId);
  if (!c) return { error: "Choose a menu section." };
  const groupName = str(f, "groupName", 80) || null;
  if (groupName && !c.groups.some((g) => g.name === groupName)) return { error: "Choose a group in this section." };
  const name = str(f, "name", 80);
  if (name.length < 2) return { error: "Enter the item’s name." };
  if ((await getAllItems()).some((i) => i.name.toLowerCase() === name.toLowerCase())) return { error: "An item with that name is already on the menu." };
  const raw = str(f, "price", 8).replace(/[,₱\s]/g, "");
  const price = raw === "" ? null : Number(raw);
  if (price !== null && (!Number.isInteger(price) || price < 0 || price > 100000)) return { error: "Price must be whole pesos." };
  let imageUrl: string | null = null;
  const photo = f.get("photo");
  if (photo instanceof File && photo.size) {
    const up = await savePhoto(photo);
    if (up.error) return { error: up.error };
    imageUrl = up.url!;
  }
  const key = `custom--${slug(name)}-${randomBytes(2).toString("hex")}`;
  await insert("menu_items", { key, categoryId, groupName, name, description: str(f, "description", 300) || null, price, imageUrl });
  await logAudit(me, "Added a menu item", `${name} · ${c.name}${price !== null ? ` · ₱${price}` : ""}`);
  refresh();
  return { ok: true, message: `${name} is now on the menu.` };
}

export async function removeMenuItem(key: string): Promise<Result> {
  const me = await staff();
  const row = (await list("menu_items", { eq: { key } }))[0];
  if (!row) return { error: "Only items added here can be removed. Use “Hide” for the others." };
  await remove("menu_items", row.id);
  await logAudit(me, "Removed a menu item", row.name);
  refresh();
  return { ok: true };
}

export async function setMenuPhoto(_: Result, f: FormData): Promise<Result> {
  const me = await staff();
  const key = str(f, "key", 160);
  const item = (await getAllItems()).find((i) => i.key === key);
  if (!item) return { error: "Unknown item." };
  const photo = f.get("photo");
  if (!(photo instanceof File) || !photo.size) return { error: "Choose a photo first." };
  const up = await savePhoto(photo);
  if (up.error) return { error: up.error };
  if (item.custom) {
    const row = (await list("menu_items", { eq: { key } }))[0];
    await update("menu_items", row.id, { imageUrl: up.url });
  } else {
    const cur = await get("menu_overrides", key);
    await upsert("menu_overrides", { key, price: cur?.price ?? null, available: cur?.available ?? true, hidden: cur?.hidden ?? false, imageUrl: up.url, updatedAt: new Date().toISOString() });
  }
  await logAudit(me, "Changed a menu photo", item.name);
  refresh();
  return { ok: true, message: "Photo updated." };
}

export async function clearMenuPhoto(key: string): Promise<Result> {
  const me = await staff();
  const item = (await getAllItems()).find((i) => i.key === key);
  if (!item) return { error: "Unknown item." };
  if (item.custom) {
    const row = (await list("menu_items", { eq: { key } }))[0];
    await update("menu_items", row.id, { imageUrl: null });
  } else {
    const cur = await get("menu_overrides", key);
    if (cur) await upsert("menu_overrides", { ...cur, imageUrl: null, updatedAt: new Date().toISOString() });
  }
  await logAudit(me, "Removed a menu photo", item.name);
  refresh();
  return { ok: true };
}

/* ---------- daily jobs (reminders + morning summary) ---------- */
export async function runDailyNow(): Promise<Result> {
  const me = await staff();
  const r = await runDailyJobs({ forceSummary: true });
  await logAudit(me, "Ran the daily messages by hand");
  refresh();
  return { ok: true, message: `Done: morning summary sent, ${r.bookingReminders} booking reminder(s), ${r.pickupReminders} pickup reminder(s), ${r.renewals} renewal reminder(s).` };
}

export type StaffRow = Pick<Staff, "id" | "name" | "email" | "role" | "disabled"> & { twoStep: boolean };
