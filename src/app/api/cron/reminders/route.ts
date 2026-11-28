import { runRenewalReminders } from "@/lib/reminders";

/**
 * Daily job: sends Black Card renewal reminders that are due.
 * Call it once a day with the header `Authorization: Bearer <CRON_SECRET>`
 * (Vercel Schedules / Cron Jobs send this header automatically when CRON_SECRET is set).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const sent = await runRenewalReminders();
  return Response.json({ ok: true, sent });
}
