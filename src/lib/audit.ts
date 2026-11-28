import "server-only";
import { insert, type Staff } from "./db";

/** Records an admin action ("who did what, when") for the owner's activity log. Never blocks the action itself. */
export async function logAudit(staff: Pick<Staff, "id" | "name">, action: string, detail?: string) {
  try {
    await insert("audit", { at: new Date().toISOString(), staffId: staff.id, staffName: staff.name, action, detail: detail?.slice(0, 400) ?? null });
  } catch (e) {
    console.error("[audit] could not save", e);
  }
}
