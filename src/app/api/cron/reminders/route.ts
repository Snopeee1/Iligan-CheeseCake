import { runDailyJobs } from "@/lib/daily";

/**
 * Daily job (run once each morning, e.g. 8:00 AM Manila): day-before reminders for room bookings
 * and cake pickups, Black Card renewal reminders, and the owner's morning summary.
 * Call it with the header `Authorization: Bearer <CRON_SECRET>`
 * (Vercel Schedules / Cron Jobs send this header automatically when CRON_SECRET is set).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const result = await runDailyJobs();
  return Response.json({ ok: true, ...result });
}
