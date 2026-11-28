import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR, UPLOAD_TYPES } from "@/lib/storage";

/** Serves photos uploaded while running offline (data/uploads). With Supabase, photos come from its storage instead. */
const TYPE_BY_EXT = Object.fromEntries(Object.entries(UPLOAD_TYPES).map(([t, e]) => [e, t]));

export async function GET(_: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const m = /^[0-9a-f-]{36}\.(jpg|png|webp)$/.exec(file);
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, file));
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": TYPE_BY_EXT[m[1]], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
