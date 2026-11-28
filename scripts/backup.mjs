// Saves a full copy of the Supabase database to backups/ich-backup-<date>.json.
//   npm run backup
// Keep the file private (it holds members' details). backups/ is never committed.
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";

const root = process.cwd();
const env = Object.fromEntries(
  readFileSync(path.join(root, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
const url = process.env.SUPABASE_URL ?? env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SECRET_KEY;
const tables = ["members", "applications", "bookings", "inquiries", "activity", "staff", "menu_overrides", "settings", "sales", "orders", "notifications", "menu_items", "audit", "pin_resets"];
const stamp = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
const dir = path.join(root, "backups");
mkdirSync(dir, { recursive: true });
const out = { exportedAt: new Date().toISOString() };

if (url && key) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  for (const t of tables) {
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from(t).select("*").range(from, from + 999);
      if (error) {
        console.warn(`! ${t}: ${error.message}`);
        break;
      }
      rows.push(...data);
      if (data.length < 1000) break;
    }
    out[t] = rows;
    console.log(`${t}: ${rows.length}`);
  }
} else {
  Object.assign(out, JSON.parse(readFileSync(path.join(root, "data", "db.json"), "utf8")));
  console.log("No Supabase keys: backed up the local data/db.json instead.");
}
const file = path.join(dir, `ich-backup-${stamp}.json`);
writeFileSync(file, JSON.stringify(out, null, 2));
console.log(`Saved ${file}`);
