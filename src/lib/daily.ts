import "server-only";
import { list, type Notification } from "./db";
import { deliverGuest, deliverStaff, adminLink } from "./notify";
import { runRenewalReminders } from "./reminders";
import { ROOMS, biz } from "./content";
import { dayLabel, fmtTime } from "./format";

/**
 * Everything that runs once a day (call /api/cron/reminders every morning, e.g. 8:00 AM Manila):
 *  - day-before reminders for confirmed room bookings and cake pickups
 *  - Black Card renewal reminders
 *  - the owner's morning summary (yesterday's sales, today's rooms and pickups, what's waiting)
 * Each message is sent once; a try that wasn't delivered (no SMS set up yet) is retried the next day.
 */
const DAY = 86400_000;
const phDate = (offsetDays = 0) => new Date(Date.now() + 8 * 3600_000 + offsetDays * DAY).toISOString().slice(0, 10);
const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;

function doneSet(log: Notification[], prefix: string) {
  const now = Date.now();
  return new Set(log.filter((n) => n.kind?.startsWith(prefix) && (n.status === "sent" || now - new Date(n.createdAt).getTime() < DAY)).map((n) => `${n.refId}|${n.kind}`));
}

export async function runDailyJobs({ forceSummary = false } = {}) {
  const today = phDate(0);
  const tomorrow = phDate(1);
  const yesterday = phDate(-1);
  const [bookings, orders, log] = await Promise.all([list("bookings"), list("orders"), list("notifications", { order: ["createdAt", "desc"], limit: 2000 })]);

  // 1. day-before reminders
  const done = doneSet(log, "remind-");
  let bookingReminders = 0;
  for (const b of bookings.filter((x) => x.date === tomorrow && x.status === "confirmed")) {
    const kind = `remind-booking:${b.date}`;
    if (done.has(`${b.id}|${kind}`)) continue;
    const room = ROOMS.find((r) => r.id === b.room)?.short ?? b.room;
    await deliverGuest({ contact: b.contact, email: b.email }, "See you tomorrow!", `Iligan Cheesecake House: reminder of your ${room} booking TOMORROW, ${dayLabel(b.date)} at ${fmtTime(b.time)}. Can’t make it? Please call ${biz.phone}. See you!`, { kind, refId: b.id });
    bookingReminders++;
  }
  let pickupReminders = 0;
  for (const o of orders.filter((x) => x.pickupDate === tomorrow && ["confirmed", "ready"].includes(x.status))) {
    const kind = `remind-pickup:${o.pickupDate}`;
    if (done.has(`${o.id}|${kind}`)) continue;
    await deliverGuest({ contact: o.mobile, email: o.email }, `Cake order ${o.ref}: pickup tomorrow`, `Iligan Cheesecake House: your cake order ${o.ref} will be ready for pickup TOMORROW, ${dayLabel(o.pickupDate)} at ${fmtTime(o.pickupTime)}. Show your order number at the counter. Thank you!`, { kind, refId: o.id });
    pickupReminders++;
  }

  // 2. renewals
  const renewals = await runRenewalReminders();

  // 3. morning summary for the owner
  let summary = false;
  const summaryKind = `summary:${today}`;
  if (forceSummary || !log.some((n) => n.kind === summaryKind)) {
    const [sales, inquiries, apps, members] = await Promise.all([list("sales", { eq: { date: yesterday } }), list("inquiries", { eq: { status: "open" } }), list("applications", { eq: { status: "new" } }), list("members")]);
    const s = sales[0];
    const rooms = bookings.filter((b) => b.date === today && b.status === "confirmed").sort((a, b) => a.time.localeCompare(b.time));
    const pickups = orders.filter((o) => o.pickupDate === today && ["confirmed", "ready"].includes(o.status)).sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
    const pendingBookings = bookings.filter((b) => b.status === "pending" && b.date >= today).length;
    const newOrders = orders.filter((o) => o.status === "new").length;
    const expiring = members.filter((m) => m.status === "active" && new Date(m.expiresAt).getTime() - Date.now() < 7 * DAY && new Date(m.expiresAt).getTime() > Date.now()).length;
    const lines = [
      `Yesterday (${dayLabel(yesterday)}): ${s ? `${peso(s.dineIn + s.takeout + s.delivery)} sales (dine-in ${peso(s.dineIn)}, takeout ${peso(s.takeout)}, delivery ${peso(s.delivery)})` : "no sales recorded yet"}`,
      "",
      `Rooms today: ${rooms.length ? "" : "none"}`,
      ...rooms.map((b) => `• ${fmtTime(b.time)} ${ROOMS.find((r) => r.id === b.room)?.short ?? b.room} · ${b.name} · ${b.guests} guests`),
      `Cake pickups today: ${pickups.length ? "" : "none"}`,
      ...pickups.map((o) => `• ${fmtTime(o.pickupTime)} ${o.ref} · ${o.qty} × ${o.item} · ${o.name}${o.status === "ready" ? " (ready)" : ""}`),
      "",
      `Waiting for you: ${pendingBookings} room request(s), ${newOrders} new cake order(s), ${inquiries.length} inquiry(ies), ${apps.length} Black Card application(s)`,
      expiring ? `Black Cards expiring this week: ${expiring}` : "",
      `Open the admin panel: ${adminLink("/admin")}`,
    ];
    await deliverStaff(`Good morning! ICH summary for ${dayLabel(today)}`, lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"), { kind: summaryKind });
    summary = true;
  }
  return { bookingReminders, pickupReminders, renewals, summary };
}
