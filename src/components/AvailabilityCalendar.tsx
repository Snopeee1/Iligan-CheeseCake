"use client";

import { useState } from "react";
import { TIME_SLOTS } from "@/lib/content";
import { Icon } from "./Icon";
import { useLang, useT } from "./Lang";

/**
 * Month view of one room: which days are free, partly booked, full, or closed (Mondays).
 * Only confirmed bookings count, and no guest details are shown, just the times taken.
 * Tapping a free day fills in the booking date.
 */
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");

export function AvailabilityCalendar({ room, busy, value, onPick, min }: { room: string; busy: { room: string; date: string; time: string }[]; value: string; onPick: (d: string) => void; min?: string }) {
  const start = value || min || "";
  const [cursor, setCursor] = useState<{ y: number; m: number } | null>(null);
  const t = useT();
  const lang = useLang();
  const base = cursor ?? (start ? { y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1 } : null);
  if (!base) return <div className="skeleton h-[300px] rounded-2xl" aria-hidden="true" />;
  const { y, m } = base;
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const taken = new Map<string, number>();
  for (const b of busy) if (b.room === room) taken.set(b.date, (taken.get(b.date) ?? 0) + 1);
  const label = new Date(Date.UTC(y, m, 15)).toLocaleDateString(lang === "fil" ? "fil-PH" : "en-PH", { month: "long", year: "numeric", timeZone: "UTC" });
  const minMonth = min ? Number(min.slice(0, 4)) * 12 + Number(min.slice(5, 7)) - 1 : -Infinity;
  const canBack = y * 12 + m > minMonth;
  const canNext = y * 12 + m < minMonth + 11;
  const go = (d: number) => {
    const t = y * 12 + m + d;
    setCursor({ y: Math.floor(t / 12), m: t % 12 });
  };

  return (
    <div className="rounded-2xl border border-line bg-white p-4" aria-label={`Room availability for ${label}`}>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className="grid size-9 place-items-center rounded-full border border-line disabled:opacity-30" onClick={() => go(-1)} disabled={!canBack} aria-label={t("Previous month")}>
          <Icon name="back" size={16} />
        </button>
        <b className="font-serif text-lg">{label}</b>
        <button type="button" className="grid size-9 place-items-center rounded-full border border-line disabled:opacity-30" onClick={() => go(1)} disabled={!canNext} aria-label={t("Next month")}>
          <Icon name="arrow" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted" aria-hidden="true">
        {DOW.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: first }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
          const monday = (first + i) % 7 === 1;
          const past = !!min && date < min;
          const n = taken.get(date) ?? 0;
          const full = n >= TIME_SLOTS.length;
          const off = monday || past || full;
          const sel = date === value;
          const tone = sel ? "bg-espresso text-gold-light ring-2 ring-gold" : off ? "bg-[#efeae2] text-muted/60" : n ? "bg-gold/25 text-ink hover:bg-gold/40" : "bg-[#eef1e8] text-ink hover:bg-sage/25";
          const what = monday ? "closed" : past ? "past" : full ? "fully booked" : n ? `${TIME_SLOTS.length - n} of ${TIME_SLOTS.length} times free` : "free";
          return (
            <button key={date} type="button" disabled={off} onClick={() => onPick(date)} aria-pressed={sel} aria-label={`${date}: ${what}`} title={what} className={`relative aspect-square rounded-lg text-sm font-semibold transition md:aspect-auto md:h-11 ${tone} ${full && !past ? "line-through" : ""}`}>
              {i + 1}
              {n && !full && !past && !sel ? <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-gold-deep" /> : null}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-[#eef1e8] ring-1 ring-sage/30" /> {t("Free")}</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-gold/30" /> {t("Some times taken")}</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-[#efeae2]" /> {t("Full or closed (Mondays)")}</span>
      </p>
    </div>
  );
}
