import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { usingSupabase } from "./db";

/**
 * Photo uploads (menu items). With Supabase, files go to the public "menu-photos" storage bucket.
 * Offline, they're saved in data/uploads and served by /media/[file].
 */
export const UPLOAD_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD = 4 * 1024 * 1024; // Vercel allows request bodies up to 4.5 MB
const BUCKET = "menu-photos";
export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

/** Checks the first bytes so a renamed non-image file is refused. */
function looksLikeImage(buf: Buffer, type: string) {
  if (type === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8;
  if (type === "image/png") return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (type === "image/webp") return buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
  return false;
}

export async function savePhoto(file: File): Promise<{ url?: string; error?: string }> {
  const ext = UPLOAD_TYPES[file.type];
  if (!ext) return { error: "Use a JPG, PNG or WebP photo." };
  if (file.size > MAX_UPLOAD) return { error: "That photo is too big. Please use one under 4 MB." };
  const buf = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(buf, file.type)) return { error: "That file doesn’t look like a photo." };
  const name = `${randomUUID()}.${ext}`;
  if (usingSupabase()) {
    const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
    const { error } = await sb.storage.from(BUCKET).upload(name, buf, { contentType: file.type, upsert: false, cacheControl: "31536000" });
    if (error) return { error: `Upload failed: ${error.message}` };
    return { url: sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl };
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return { url: `/media/${name}` };
}
