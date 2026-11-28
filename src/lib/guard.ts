import "server-only";
import { headers } from "next/headers";

/**
 * Spam protection for the public forms, in layers:
 *  1. honeypot: a hidden "company" field people never see or fill in;
 *  2. timing: a form sent less than 3 seconds after it appeared was typed by a bot;
 *  3. rate limit: at most 5 successful sends per form per visitor every 10 minutes;
 *  4. Cloudflare Turnstile (a free, quiet "are you human?" check), only when
 *     TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY are set.
 */

const WINDOW = 10 * 60_000;
const MAX = 5;
const hits = new Map<string, number[]>();

async function visitor() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim();
}

export type Guard = { bot: true } | { bot: false; error?: string };

export async function guardForm(f: FormData, form: string): Promise<Guard> {
  if (String(f.get("company") ?? "") !== "") return { bot: true };
  const started = Number(f.get("_t") ?? 0);
  if (started && Date.now() - started < 3000) return { bot: true };

  const ip = await visitor();
  const key = `${form}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX) return { bot: false, error: "You’ve sent a few requests already. Please wait about 10 minutes, or message us on Messenger." };

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    const token = String(f.get("cf-turnstile-response") ?? "");
    if (!token) return { bot: false, error: "Please wait for the security check to finish, then send again." };
    try {
      const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret, response: token, remoteip: ip }) });
      const j = (await r.json()) as { success?: boolean };
      if (!j.success) return { bot: false, error: "The security check didn’t pass. Please refresh the page and try again." };
    } catch {
      // if Cloudflare can't be reached, don't block real guests
    }
  }

  hits.set(key, recent);
  return { bot: false };
}

/** Call once a form was saved, so only real sends count toward the limit. */
export async function markSent(form: string) {
  const key = `${form}:${await visitor()}`;
  const now = Date.now();
  hits.set(key, [...(hits.get(key) ?? []).filter((t) => now - t < WINDOW), now]);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW)) hits.delete(k);
}
