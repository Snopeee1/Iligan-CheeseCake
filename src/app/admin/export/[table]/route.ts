import { getStaff } from "@/lib/auth";
import { list, TABLES, type Table } from "@/lib/db";
import { todayPH } from "@/lib/format";

/**
 * Staff downloads.
 *   /admin/export/<table>   a CSV file that opens in Excel or Google Sheets (no PINs or passwords)
 *   /admin/export/backup    owner only: a full JSON copy of every table, for safekeeping or restoring
 */
const CSV_TABLES: Partial<Record<Table, string>> = {
  bookings: "room-bookings",
  orders: "cake-orders",
  members: "black-card-members",
  applications: "black-card-applications",
  inquiries: "inquiries",
  sales: "daily-sales",
  activity: "counter-activity",
  notifications: "alerts-and-messages",
  audit: "staff-activity-log",
};
const SECRET = new Set(["pinHash", "passwordHash", "totpSecret", "codeHash"]);
const OWNER_ONLY = new Set(["audit"]);

function toCsv(rows: Record<string, unknown>[]) {
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((c) => !SECRET.has(c));
  const cell = (v: unknown) => {
    if (v === null || v === undefined) return "";
    let s = typeof v === "object" ? JSON.stringify(v) : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formulas from running
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
}

export async function GET(_: Request, ctx: { params: Promise<{ table: string }> }) {
  const staff = await getStaff();
  if (!staff) return new Response("Please sign in to the admin panel first.", { status: 401 });
  const { table } = await ctx.params;
  const stamp = todayPH();

  if (table === "backup") {
    if (staff.role !== "owner") return new Response("Only the owner can download a full backup.", { status: 403 });
    const data: Record<string, unknown> = { exportedAt: new Date().toISOString(), exportedBy: staff.name };
    for (const t of TABLES) data[t] = await list(t);
    return new Response(JSON.stringify(data, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="ich-backup-${stamp}.json"`, "Cache-Control": "no-store" },
    });
  }

  if (OWNER_ONLY.has(table) && staff.role !== "owner") return new Response("Only the owner can download this.", { status: 403 });
  const name = CSV_TABLES[table as Table];
  if (!name) return new Response("Unknown download.", { status: 404 });
  const rows = (await list(table as Table)) as unknown as Record<string, unknown>[];
  return new Response(toCsv(rows), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ich-${name}-${stamp}.csv"`, "Cache-Control": "no-store" },
  });
}
