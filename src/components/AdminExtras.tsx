"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAlertCounts, sendDueReminders, sendRenewalReminder, sendTestAlert, setOrderStatus, type Result } from "@/app/actions/admin";
import { Icon } from "./Icon";

function useAction() {
  const [pending, start] = useTransition();
  const [r, setR] = useState<Result>({});
  const run = (fn: () => Promise<Result>) => start(async () => setR(await fn()));
  return { pending, r, run };
}
function Note({ r }: { r: Result }) {
  if (r.error) return <span className="err">{r.error}</span>;
  if (r.message) return <span className="text-xs font-semibold text-sage">{r.message}</span>;
  return null;
}

/* ---------- cake orders ---------- */
export function OrderActions({ id, status, price }: { id: string; status: string; price?: number | null }) {
  const { pending, r, run } = useAction();
  const [amount, setAmount] = useState(price ? String(price) : "");
  const go = (s: "confirmed" | "ready" | "picked-up" | "cancelled") => run(() => setOrderStatus(id, s, amount));
  return (
    <div className="grid gap-1.5">
      {status === "new" ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="flex items-center gap-1 rounded-lg border border-line bg-white px-2 text-sm">
            ₱
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" placeholder="Total" aria-label="Total price in pesos" className="w-20 py-1.5 outline-none" />
          </label>
          <button className="btn btn-berry btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => go("confirmed")}>
            Confirm
          </button>
          <button className="btn btn-white btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => go("cancelled")}>
            Cancel
          </button>
        </div>
      ) : null}
      {status === "confirmed" ? (
        <div className="flex flex-wrap gap-1.5">
          <button className="btn btn-berry btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => go("ready")}>
            Cake is ready
          </button>
          <button className="btn btn-white btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => go("cancelled")}>
            Cancel
          </button>
        </div>
      ) : null}
      {status === "ready" ? (
        <div className="flex flex-wrap gap-1.5">
          <button className="btn btn-berry btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => go("picked-up")}>
            Picked up
          </button>
          <button className="btn btn-white btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => go("cancelled")}>
            Cancel
          </button>
        </div>
      ) : null}
      <Note r={r} />
    </div>
  );
}

/* ---------- reminders & alerts ---------- */
export function RemindButton({ memberId }: { memberId: string }) {
  const { pending, r, run } = useAction();
  return (
    <span className="grid gap-1">
      <button className="btn btn-white btn-sm !px-3 !py-1.5" disabled={pending} onClick={() => run(() => sendRenewalReminder(memberId))}>
        <Icon name="bell" size={14} /> Remind
      </button>
      <Note r={r} />
    </span>
  );
}
export function DueRemindersButton() {
  const { pending, r, run } = useAction();
  return (
    <span className="grid gap-1">
      <button className="btn btn-gold btn-sm" disabled={pending} onClick={() => run(sendDueReminders)}>
        <Icon name="bell" size={16} /> {pending ? "Sending…" : "Send due reminders"}
      </button>
      <Note r={r} />
    </span>
  );
}
export function TestAlertButton() {
  const { pending, r, run } = useAction();
  return (
    <span className="grid justify-items-start gap-1">
      <button className="btn btn-ink btn-sm" disabled={pending} onClick={() => run(sendTestAlert)}>
        <Icon name="send" size={16} /> {pending ? "Sending…" : "Send a test alert"}
      </button>
      <Note r={r} />
    </span>
  );
}

/* ---------- live "new request" alert inside the admin panel ---------- */
type Counts = { bookings: number; orders: number; inquiries: number; applications: number };
const LABEL: Record<keyof Counts, [string, string, string]> = {
  bookings: ["room request", "room requests", "/admin/reservations?f=pending"],
  orders: ["cake order", "cake orders", "/admin/orders"],
  inquiries: ["inquiry", "inquiries", "/admin/inquiries"],
  applications: ["Black Card application", "Black Card applications", "/admin/members"],
};

function chime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 0.55);
    });
  } catch {
    /* sound is optional */
  }
}

const noopSubscribe = () => () => {};

/** Checks for new requests every 30 seconds while the admin panel is open: plays a chime, shows a pop-up and (if allowed) a desktop notification. */
export function AdminPulse() {
  const router = useRouter();
  const last = useRef<Counts | null>(null);
  const [news, setNews] = useState<{ key: keyof Counts; n: number }[]>([]);
  const [, bump] = useState(0);
  // read the browser's permission directly; the server snapshot hides the button until hydrated
  const perm = useSyncExternalStore(
    noopSubscribe,
    () => (typeof Notification === "undefined" ? "unsupported" : Notification.permission),
    () => "granted",
  );
  const setPerm = () => bump((n) => n + 1);

  useEffect(() => {
    let alive = true;
    const baseTitle = document.title.replace(/^\(\d+\)\s*/, "");
    const tick = async () => {
      let c: Counts | null = null;
      try {
        c = await getAlertCounts();
      } catch {
        return;
      }
      if (!alive || !c) return;
      const total = c.bookings + c.orders + c.inquiries + c.applications;
      document.title = total ? `(${total}) ${document.title.replace(/^\(\d+\)\s*/, "") || baseTitle}` : document.title.replace(/^\(\d+\)\s*/, "");
      const prev = last.current;
      last.current = c;
      if (!prev) return;
      const up = (Object.keys(c) as (keyof Counts)[]).filter((k) => c![k] > prev[k]).map((k) => ({ key: k, n: c![k] - prev[k] }));
      if (!up.length) return;
      setNews(up);
      chime();
      router.refresh();
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const body = up.map((u) => `${u.n} new ${LABEL[u.key][u.n === 1 ? 0 : 1]}`).join(", ");
        new Notification("Iligan Cheesecake House", { body, tag: "ich-new" });
      }
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [router]);

  return (
    <>
      {perm === "default" ? (
        <button
          type="button"
          onClick={async () => {
            await Notification.requestPermission();
            setPerm();
          }}
          className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-gold-light shadow-[var(--shadow-deep)] ring-1 ring-gold/40 hover:bg-espresso-2"
        >
          <Icon name="bell" size={16} /> Turn on new-request alerts
        </button>
      ) : null}
      {news.length ? (
        <div role="status" className="fade-up fixed top-4 right-4 z-50 grid w-[min(360px,calc(100vw-32px))] gap-3 rounded-2xl bg-espresso p-5 text-cream shadow-[var(--shadow-deep)] ring-1 ring-gold/50">
          <div className="flex items-center justify-between">
            <b className="flex items-center gap-2 font-serif text-xl text-gold-light">
              <Icon name="bell" /> New request{news.reduce((n, x) => n + x.n, 0) > 1 ? "s" : ""}!
            </b>
            <button type="button" aria-label="Close" onClick={() => setNews([])} className="grid size-8 place-items-center rounded-full hover:bg-white/10">
              <Icon name="x" size={16} />
            </button>
          </div>
          <ul className="grid gap-1.5 text-sm">
            {news.map((u) => (
              <li key={u.key}>
                <Link href={LABEL[u.key][2]} onClick={() => setNews([])} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 hover:bg-white/10">
                  {u.n} new {LABEL[u.key][u.n === 1 ? 0 : 1]} <Icon name="arrow" size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
