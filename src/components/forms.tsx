"use client";

import { useActionState, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { applyBlackCard, placeCakeOrder, requestBooking, submitInquiry, type FormState } from "@/app/actions/public";
import { CAKE_FLAVOURS, CAKE_SIZES, PICKUP_TIMES, ROOMS, TIME_SLOTS, peso } from "@/lib/content";
import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { LangField, useT } from "./Lang";
import { Icon } from "./Icon";
import { fmtTime } from "@/lib/format";

const init: FormState = {};

export function Field({ label, name, error, hint, children, className = "" }: { label: string; name: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    // the label wraps its input, so the association never depends on (possibly clashing) ids
    <label className={`label ${className}`}>
      <span>
        {label} {hint ? <span className="hint">· {hint}</span> : null}
      </span>
      {children}
      {error ? (
        <span className="err" id={`${name}-err`} role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

/** Hidden anti-spam fields: a honeypot, the time the form appeared, and Cloudflare Turnstile when it's set up. */
const TURNSTILE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
function Honeypot() {
  return (
    <>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden="true" />
      <LangField />
      <input
        type="hidden"
        name="_t"
        ref={(el) => {
          if (el && !el.value) el.value = String(Date.now());
        }}
      />
    </>
  );
}
export function BotCheck() {
  if (!TURNSTILE) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div className="cf-turnstile" data-sitekey={TURNSTILE} data-theme="light" />
    </>
  );
}

/** "I agree to the Privacy Policy": required on every form that collects personal details. */
export function Consent({ error, checked, dark = false, name = "consent", children }: { error?: string; checked?: boolean; dark?: boolean; name?: string; children?: React.ReactNode }) {
  const t = useT();
  return (
    <label className={`flex items-start gap-2.5 text-sm ${dark ? "text-cream/75" : "text-muted"}`}>
      <input type="checkbox" name={name} className="mt-1 size-4 flex-none accent-[var(--color-berry)]" defaultChecked={checked} aria-invalid={!!error} />
      <span>
        {children ?? t("I agree that Iligan Cheesecake House may use my details to reply to this request, as explained in the")}{" "}
        <Link href="/privacy" target="_blank" className={`font-semibold underline underline-offset-2 ${dark ? "text-gold-light" : "text-berry"}`}>
          {t("Privacy Policy")}
        </Link>
        .
        {error ? (
          <span className="err block" role="alert">
            {error}
          </span>
        ) : null}
      </span>
    </label>
  );
}

function FormError({ msg }: { msg?: string }) {
  return msg ? (
    <p className="bad-msg md:col-span-2" role="alert">
      {msg}
    </p>
  ) : null;
}

export function Success({ message, onReset }: { message?: string; onReset?: () => void }) {
  const t = useT();
  return (
    <div className="grid justify-items-start gap-4 fade-up" role="status">
      <span className="grid size-14 place-items-center rounded-full bg-[#eef1e8] text-sage">
        <Icon name="check" size={28} />
      </span>
      <h3 className="h3">{t("Received with thanks")}</h3>
      <p className="text-muted">{message}</p>
      {onReset ? (
        <button type="button" className="link" onClick={onReset}>
          {t("Send another")} <Icon name="arrow" size={16} />
        </button>
      ) : null}
    </div>
  );
}

/** Today's date in Manila, read on the client only (current time can't be read during prerender). */
const noop = () => () => {};
function useMinDate() {
  return useSyncExternalStore(noop, () => new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10), () => undefined);
}

/* ---------------- Quick inquiry ---------------- */
export function InquiryForm({ defaultTopic = "VIP Room", source = "website" }: { defaultTopic?: string; source?: "website" | "card" }) {
  const [key, setKey] = useState(0);
  return <InquiryInner key={key} defaultTopic={defaultTopic} source={source} onReset={() => setKey((k) => k + 1)} />;
}
function InquiryInner({ defaultTopic, source, onReset }: { defaultTopic: string; source: string; onReset: () => void }) {
  const [state, action, pending] = useActionState(submitInquiry, init);
  const t = useT();
  const minDate = useMinDate();
  if (state.ok) return <div className="p-6 md:p-8"><Success message={state.message} onReset={onReset} /></div>;
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const topics = ["Order", "Reserve a table", "VIP Room", "Book the whole place", "Packages", "Black Card"];
  return (
    <form action={action} className="relative grid gap-4 p-6 md:grid-cols-2 md:p-8" noValidate>
      <Honeypot />
      <input type="hidden" name="source" value={source} />
      <fieldset className="md:col-span-2">
        <legend className="mb-2 text-sm font-semibold">{t("I’d like to")}</legend>
        <div className="chips">
          {topics.map((x) => (
            <label key={x}>
              <input type="radio" name="topic" value={x} defaultChecked={(v.topic ?? defaultTopic) === x} />
              <span>{t(x)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={t("Full name")} name="name" error={e.name}>
        <input id="name" name="name" className="input" placeholder={t("e.g. Maria Santos")} defaultValue={v.name} autoComplete="name" aria-invalid={!!e.name} required />
      </Field>
      <Field label={t("Mobile or Messenger name")} name="contact" error={e.contact}>
        <input id="inq-contact" name="contact" className="input" placeholder="09XX XXX XXXX" defaultValue={v.contact}autoComplete="tel" aria-invalid={!!e.contact} required />
      </Field>
      <Field label={t("Date")} name="date" hint={t("optional")} error={e.date}>
        <input id="date" type="date" name="date" min={minDate} className="input" defaultValue={v.date} aria-invalid={!!e.date} />
      </Field>
      <Field label={t("Guests")} name="guests" hint={t("optional")} error={e.guests}>
        <input id="guests" type="number" name="guests" min={1} max={60} className="input" placeholder={t("e.g. 10")} defaultValue={v.guests} aria-invalid={!!e.guests} />
      </Field>
      <Field label={t("Message")} name="message" className="md:col-span-2">
        <textarea id="message" name="message" className="input" rows={3} placeholder={t("Tell us about your order or celebration…")} defaultValue={v.message} />
      </Field>
      <div className="md:col-span-2">
        <Consent error={e.consent} checked={v.consent === "on"} />
      </div>
      <FormError msg={e.form} />
      <div className="md:col-span-2">
        <BotCheck />
      </div>
      <div className="flex flex-col items-stretch justify-between gap-4 md:col-span-2 md:flex-row md:items-center">
        <small className="text-xs text-muted">{t("We’ll get back to you on Messenger or by phone. Your details are only used to reply to you.")}</small>
        <button className="btn btn-berry" disabled={pending}>
          {pending ? t("Sending…") : t("Send message")} <Icon name="send" />
        </button>
      </div>
    </form>
  );
}

/* ---------------- Booking request ---------------- */
export function BookingForm({ member, initialRoom = "family", busy = [] }: { member?: { name: string; mobile: string; vouchersLeft: number } | null; initialRoom?: string; busy?: { room: string; date: string; time: string }[] }) {
  const [key, setKey] = useState(0);
  return <BookingInner key={key} member={member} initialRoom={initialRoom} busy={busy} onReset={() => setKey((k) => k + 1)} />;
}
function BookingInner({ member, initialRoom, busy, onReset }: { member?: { name: string; mobile: string; vouchersLeft: number } | null; initialRoom: string; busy: { room: string; date: string; time: string }[]; onReset: () => void }) {
  const [state, action, pending] = useActionState(requestBooking, init);
  const t = useT();
  const minDate = useMinDate();
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const sp = useSearchParams();
  const wanted = sp.get("room");
  const [picked, setRoom] = useState<string | null>(v.room ?? null);
  const room = picked ?? (wanted && ROOMS.some((x) => x.id === wanted) ? wanted : initialRoom);
  const [date, setDate] = useState(v.date ?? "");
  const [chosenTime, setTime] = useState(v.time ?? "15:00");
  const [guests, setGuests] = useState(v.guests ?? "");
  const r = ROOMS.find((x) => x.id === room) ?? ROOMS[0];
  const monday = date ? new Date(`${date}T12:00:00+08:00`).getUTCDay() === 1 : false;
  const takenTimes = useMemo(() => new Set(busy.filter((b) => b.room === room && b.date === date).map((b) => b.time)), [busy, room, date]);
  // a booked slot can never stay selected (e.g. the 3 PM default on a busy day)
  const time = takenTimes.has(chosenTime) ? "" : chosenTime;

  if (state.ok)
    return (
      <div className="panel">
        <Success message={state.message} onReset={onReset} />
      </div>
    );

  return (
    <form action={action} className="relative grid items-start gap-6 lg:grid-cols-[1fr_380px]" noValidate>
      <Honeypot />
      <div className="panel grid gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t("Room")}</legend>
          <div className="chips">
            {ROOMS.map((x) => (
              <label key={x.id}>
                <input type="radio" name="room" value={x.id} checked={room === x.id} onChange={() => setRoom(x.id)} />
                <span>
                  {x.short} · {x.capacity.replace("Good for ", "")}
                </span>
              </label>
            ))}
          </div>
          {e.room ? <span className="err">{e.room}</span> : null}
        </fieldset>
        <AvailabilityCalendar room={room} busy={busy} value={date} onPick={setDate} min={minDate} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Date")} name="date" error={e.date || (monday ? t("We’re closed on Mondays.") : undefined)}>
            <input id="date" type="date" name="date" min={minDate} className="input" value={date} onChange={(ev) => setDate(ev.target.value)} aria-invalid={!!e.date || monday} required />
          </Field>
          <Field label={t("Guests")} name="guests" error={e.guests} hint={t("max {n}", { n: r.max })}>
            <input id="guests" type="number" name="guests" min={1} max={r.max} className="input" placeholder={t("e.g. 10")} value={guests} onChange={(ev) => setGuests(ev.target.value)} aria-invalid={!!e.guests} required />
          </Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t("Start time")}</legend>
          <div className="chips">
            {TIME_SLOTS.map((slot) => {
              const taken = takenTimes.has(slot);
              return (
                <label key={slot} className={taken ? "pointer-events-none opacity-40" : ""}>
                  <input type="radio" name="time" value={slot} checked={time === slot} onChange={() => setTime(slot)} disabled={taken} />
                  <span>
                    {fmtTime(slot)}
                    {taken ? ` · ${t("booked")}` : ""}
                  </span>
                </label>
              );
            })}
          </div>
          {e.time ? <span className="err">{e.time}</span> : null}
        </fieldset>
        <Field label={t("Occasion")} name="occasion">
          <select id="occasion" name="occasion" className="input" defaultValue={v.occasion ?? "Birthday"}>
            {["Birthday", "Family gathering", "Business meeting", "Training / seminar", "Anniversary", "Despedida", "Other"].map((o) => (
              <option key={o} value={o}>{t(o)}</option>
            ))}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Full name")} name="name" error={e.name}>
            <input id="name" name="name" className="input" defaultValue={v.name ?? member?.name} autoComplete="name" aria-invalid={!!e.name} required />
          </Field>
          <Field label={t("Mobile or Messenger")} name="contact" error={e.contact}>
            <input id="contact" name="contact" className="input" placeholder="09XX XXX XXXX" defaultValue={v.contact ?? member?.mobile} autoComplete="tel" aria-invalid={!!e.contact} required />
          </Field>
        </div>
        <Field label={t("Email")} name="email" hint={t("optional · for your confirmation")} error={e.email}>
          <input id="email" type="email" name="email" className="input" placeholder="name@email.com" defaultValue={v.email} autoComplete="email" aria-invalid={!!e.email} />
        </Field>
        <Field label={t("Notes")} name="notes" hint={t("optional")}>
          <textarea id="notes" name="notes" className="input" rows={3} placeholder={t("Cake, decorations, special requests…")} defaultValue={v.notes} />
        </Field>
        {member && member.vouchersLeft > 0 ? (
          <label className="flex items-center gap-3 rounded-xl bg-cheesecake/60 px-4 py-3 text-sm font-medium">
            <input type="checkbox" name="useVoucher" className="size-5 accent-[var(--color-berry)]" defaultChecked={v.useVoucher === "on"} />
            {t("Use one ₱400 voucher on this visit ({n} left)", { n: member.vouchersLeft })}
          </label>
        ) : null}
        <Consent error={e.consent} checked={v.consent === "on"} />
        <FormError msg={e.form} />
        <BotCheck />
      </div>
      <aside className="glow-dark sticky top-28 grid gap-3 rounded-3xl p-7 shadow-[var(--shadow-deep)]">
        <div className="eyebrow">{t("Your request")}</div>
        <h3 className="h3">{r.short}</h3>
        <Row k={t("Date")} v={date ? new Date(`${date}T12:00:00+08:00`).toLocaleDateString("en-PH", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—"} />
        <Row k={t("Time")} v={time ? fmtTime(time) : t("Pick a time")} />
        <Row k={t("Guests")} v={guests || "—"} />
        {r.id === "exclusive" ? (
          <Row k={t("Food & drinks")} v={<span>₱50,000 · promo ₱40–45k</span>} />
        ) : (
          <>
            <Row k={t("Consumable")} v={member ? <s className="opacity-60">{peso(r.consumable)}</s> : peso(r.consumable)} />
            <Row k={t("Black Card member")} v={<span className="text-gold-light">{r.member ? peso(r.member) : "—"}</span>} />
            <Row k={t("Room fee")} v={t("Waived · first 4 hrs")} />
          </>
        )}
        <button className="btn btn-gold mt-2" disabled={pending || monday}>
          {pending ? t("Sending…") : t("Send booking request")} <Icon name="arrow" />
        </button>
        <p className="text-xs text-cream/60">{t("Not yet confirmed — our team will message you. Extra hours ₱1,500 each. The amount is spent on food and drinks.")}</p>
      </aside>
    </form>
  );
}
function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-gold/15 py-2 text-sm">
      <span className="text-cream/65">{k}</span>
      <b className="text-right font-semibold">{v}</b>
    </div>
  );
}

/* ---------------- Black Card application ---------------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function ApplyForm() {
  const [state, action, pending] = useActionState(applyBlackCard, init);
  const t = useT();
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const [mm, setMm] = useState(v.birthday?.slice(0, 2) ?? "");
  const [dd, setDd] = useState(v.birthday?.slice(3, 5) ?? "");
  if (state.ok)
    return (
      <div className="panel">
        <Success message={state.message} />
      </div>
    );
  return (
    <form action={action} className="panel relative grid gap-4" noValidate>
      <Honeypot />
      <div>
        <div className="eyebrow">{t("Apply now")}</div>
        <h3 className="h3 mt-1.5">{t("Black Card application")}</h3>
        <p className="text-[15px] text-muted">{t("₱2,200 · valid for 1 year. We’ll contact you to complete payment and switch on your digital card.")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("Full name")} name="name" error={e.name}>
          <input id="name" name="name" className="input" placeholder={t("e.g. Maria Santos")} defaultValue={v.name} autoComplete="name" aria-invalid={!!e.name} />
        </Field>
        <Field label={t("Mobile number")} name="mobile" error={e.mobile}>
          <input id="mobile" name="mobile" inputMode="tel" className="input" placeholder="0917 123 4567" defaultValue={v.mobile} autoComplete="tel" aria-invalid={!!e.mobile} />
        </Field>
        <Field label={t("Email")} name="email" hint={t("optional")} error={e.email}>
          <input id="email" type="email" name="email" className="input" placeholder="name@email.com" defaultValue={v.email} autoComplete="email" aria-invalid={!!e.email} />
        </Field>
        <Field label={t("Payment method")} name="payment" error={e.payment}>
          <select id="payment" name="payment" className="input" defaultValue={v.payment ?? "cash"}>
            <option value="cash">{t("Cash (in store)")}</option>
            <option value="card">{t("Card (in store)")}</option>
            <option value="bank">{t("Bank transfer")}</option>
          </select>
        </Field>
        <Field label={t("Birthday")} name="birthday" hint={t("for your free birthday slice")} error={e.birthday} className="sm:col-span-2">
          <div className="grid grid-cols-2 gap-3">
            <select aria-label="Birth month" className="input" value={mm} onChange={(ev) => setMm(ev.target.value)}>
              <option value="">{t("Month")}</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={String(i + 1).padStart(2, "0")}>
                  {m}
                </option>
              ))}
            </select>
            <select aria-label="Birth day" className="input" value={dd} onChange={(ev) => setDd(ev.target.value)}>
              <option value="">{t("Day")}</option>
              {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <input type="hidden" name="birthday" value={mm && dd ? `${mm}-${dd}` : ""} />
        </Field>
      </div>
      <Consent name="agree" error={e.agree} checked={v.agree === "on"}>
        {t("I agree to be contacted about my application, I’ve read the")}{" "}
        <Link href="/terms#black-card" target="_blank" className="font-semibold text-berry underline underline-offset-2">
          {t("Black Card terms")}
        </Link>{" "}
        {t("(the full terms are confirmed before payment), and I accept the")}
      </Consent>
      <FormError msg={e.form} />
      <BotCheck />
      <button className="btn btn-berry justify-self-start" disabled={pending}>
        {pending ? t("Sending…") : t("Submit application")} <Icon name="arrow" />
      </button>
    </form>
  );
}

/* ---------------- Whole-cake pre-order ---------------- */
export function CakeOrderForm() {
  const [key, setKey] = useState(0);
  return <CakeOrderInner key={key} onReset={() => setKey((k) => k + 1)} />;
}
function CakeOrderInner({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState(placeCakeOrder, init);
  const t = useT();
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const today = useMinDate();
  const minDate = today ? new Date(new Date(`${today}T12:00:00+08:00`).getTime() + 86400_000 + 8 * 3600_000).toISOString().slice(0, 10) : undefined;
  const [size, setSize] = useState(v.size ?? "whole");
  const [item, setItem] = useState(v.item ?? CAKE_FLAVOURS[0]);
  const [qty, setQty] = useState(v.qty ?? "1");
  const [date, setDate] = useState(v.pickupDate ?? "");
  const [time, setTime] = useState(v.pickupTime ?? "15:00");
  const monday = date ? new Date(`${date}T12:00:00+08:00`).getUTCDay() === 1 : false;
  const sz = CAKE_SIZES.find((x) => x.id === size) ?? CAKE_SIZES[0];

  if (state.ok)
    return (
      <div className="panel">
        <Success message={state.message} onReset={onReset} />
      </div>
    );

  return (
    <form action={action} className="relative grid items-start gap-6 lg:grid-cols-[1fr_380px]" noValidate>
      <Honeypot />
      <div className="panel grid gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t("1. What would you like?")}</legend>
          <div className="chips">
            {CAKE_SIZES.map((x) => (
              <label key={x.id}>
                <input type="radio" name="size" value={x.id} checked={size === x.id} onChange={() => setSize(x.id)} />
                <span>
                  {t(x.label)} · {t(x.hint)}
                </span>
              </label>
            ))}
          </div>
          {e.size ? <span className="err">{e.size}</span> : null}
        </fieldset>
        {size === "whole" ? (
          <Field label={t("2. Flavour")} name="item" error={e.item}>
            <select id="item" name="item" className="input" value={item} onChange={(ev) => setItem(ev.target.value)}>
              {CAKE_FLAVOURS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </Field>
        ) : (
          <p className="rounded-xl bg-cheesecake/60 px-4 py-3 text-sm">
            <b>{t("2. Flavours:")}</b> {t("an assorted box lets you taste different cheesecakes. Write your favourite flavours in the notes, or let our team choose for you.")}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("3. How many?")} name="qty" error={e.qty}>
            <input id="qty" type="number" name="qty" min={1} max={20} className="input" value={qty} onChange={(ev) => setQty(ev.target.value)} aria-invalid={!!e.qty} />
          </Field>
          <Field label={t("4. Pickup date")} name="pickupDate" error={e.pickupDate || (monday ? t("We’re closed on Mondays.") : undefined)}>
            <input id="pickupDate" type="date" name="pickupDate" min={minDate} className="input" value={date} onChange={(ev) => setDate(ev.target.value)} aria-invalid={!!e.pickupDate || monday} />
          </Field>
          <Field label={t("Pickup time")} name="pickupTime" error={e.pickupTime}>
            <select id="pickupTime" name="pickupTime" className="input" value={time} onChange={(ev) => setTime(ev.target.value)}>
              {PICKUP_TIMES.map((pt) => (
                <option key={pt} value={pt}>
                  {fmtTime(pt)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={t("Message on the cake")} name="dedication" hint={t("optional · up to 60 letters")}>
          <input id="dedication" name="dedication" maxLength={60} className="input" placeholder={t("e.g. Happy 7th Birthday, Mia!")} defaultValue={v.dedication} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("5. Your name")} name="name" error={e.name}>
            <input id="name" name="name" className="input" placeholder={t("e.g. Maria Santos")} defaultValue={v.name} autoComplete="name" aria-invalid={!!e.name} />
          </Field>
          <Field label={t("Mobile number")} name="mobile" error={e.mobile}>
            <input id="mobile" name="mobile" inputMode="tel" className="input" placeholder="0917 123 4567" defaultValue={v.mobile} autoComplete="tel" aria-invalid={!!e.mobile} />
          </Field>
        </div>
        <Field label={t("Email")} name="email" hint={t("optional")} error={e.email}>
          <input id="email" type="email" name="email" className="input" placeholder="name@email.com" defaultValue={v.email} autoComplete="email" aria-invalid={!!e.email} />
        </Field>
        <Field label={t("Notes")} name="notes" hint={t("optional")}>
          <textarea id="notes" name="notes" className="input" rows={3} placeholder={t("Flavours for the box, candles, or delivery by Grab or Maxim…")} defaultValue={v.notes} />
        </Field>
        <Consent error={e.consent} checked={v.consent === "on"} />
        <FormError msg={e.form} />
        <BotCheck />
      </div>
      <aside className="glow-dark sticky top-28 grid gap-3 rounded-3xl p-7 shadow-[var(--shadow-deep)]">
        <div className="eyebrow">{t("Your order")}</div>
        <h3 className="h3">{size === "whole" ? item : t(sz.label)}</h3>
        <Row k={t("Type")} v={t(sz.label)} />
        <Row k={t("How many")} v={qty || "—"} />
        <Row k={t("Pickup")} v={date ? `${new Date(`${date}T12:00:00+08:00`).toLocaleDateString("en-PH", { weekday: "short", day: "numeric", month: "short" })} · ${fmtTime(time)}` : t("Pick a date")} />
        <Row k={t("Price")} v={t("We’ll confirm it with you")} />
        <button className="btn btn-gold mt-2" disabled={pending || monday}>
          {pending ? t("Sending…") : t("Send my order")} <Icon name="arrow" />
        </button>
        <p className="text-xs text-cream/60">{t("Nothing is charged yet. Our team will text you the price and how to pay, then bake your cake fresh for pickup.")}</p>
      </aside>
    </form>
  );
}
