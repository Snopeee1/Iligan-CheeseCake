"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { addMenuItem, beginTwoStep, clearMenuPhoto, clearStaffTwoStep, confirmTwoStep, removeMenuItem, resetStaffPassword, runDailyNow, saveBooking, saveOrder, setMenuPhoto, setStaffDisabled, turnOffTwoStep, type StaffRow } from "@/app/actions/manage";
import type { Result } from "@/app/actions/admin";
import { CAKE_FLAVOURS, CAKE_SIZES, PICKUP_TIMES, ROOMS, TIME_SLOTS } from "@/lib/content";
import { fmtTime } from "@/lib/format";
import { Icon } from "./Icon";
import { useKeepValues } from "./keepForm";

const init: Result = {};
function Msg({ r }: { r: Result }) {
  if (r.error) return <p className="bad-msg" role="alert">{r.error}</p>;
  if (r.ok && r.message) return <p className="ok-msg" role="status">{r.message}</p>;
  return null;
}
function Small({ r }: { r: Result }) {
  if (r.error) return <span className="err">{r.error}</span>;
  if (r.message) return <span className="text-xs font-semibold text-sage">{r.message}</span>;
  return null;
}

/* ---------------- modal shell ---------------- */
function Modal({ label, title, trigger, children }: { label: string; title: string; trigger: (open: () => void) => React.ReactNode; children: (close: () => void) => React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(0); // remount the form each time it opens, so it starts fresh
  const [isOpen, setOpen] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);
  const open = () => {
    setN((x) => x + 1);
    setOpen(true);
  };
  const close = () => setOpen(false);
  return (
    <>
      {trigger(open)}
      <dialog ref={ref} onClose={() => setOpen(false)} aria-label={label} className="m-auto w-[min(720px,calc(100vw-24px))] rounded-3xl border border-line bg-[#fffaf0] p-0 shadow-[var(--shadow-deep)] backdrop:bg-espresso/60">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-serif text-2xl font-semibold">{title}</h2>
          <button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-cheesecake">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="max-h-[75dvh] overflow-y-auto p-6" key={n}>
          {isOpen ? children(close) : null}
        </div>
      </dialog>
    </>
  );
}

const L = ({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) => (
  <label className={`grid gap-1 text-sm font-semibold ${className}`}>
    {label}
    {children}
  </label>
);
const SOURCES: [string, string][] = [
  ["phone", "Phone call"],
  ["messenger", "Messenger"],
  ["walk-in", "Walk-in / at the counter"],
];

/* ---------------- bookings ---------------- */
export type BookingInput = { id: string; room: string; date: string; time: string; guests: number; occasion: string; name: string; contact: string; email?: string | null; notes?: string | null; staffNote?: string | null; status: string };

export function BookingEditor({ booking }: { booking?: BookingInput }) {
  return (
    <Modal
      label={booking ? "Edit booking" : "Add a booking"}
      title={booking ? `Edit booking · ${booking.name}` : "Add a booking"}
      trigger={(open) =>
        booking ? (
          <button type="button" className="btn btn-white btn-sm !px-3 !py-1.5" onClick={open}>
            <Icon name="edit" size={14} /> Edit
          </button>
        ) : (
          <button type="button" className="btn btn-gold btn-sm" onClick={open}>
            <Icon name="plus" size={16} /> Add a booking
          </button>
        )
      }
    >
      {(close) => <BookingForm booking={booking} onDone={close} />}
    </Modal>
  );
}
function BookingForm({ booking, onDone }: { booking?: BookingInput; onDone: () => void }) {
  const [state, action, pending] = useActionState(async (p: Result, f: FormData) => {
    const r = await saveBooking(p, f);
    if (r.ok) setTimeout(onDone, 900);
    return r;
  }, init);
  const submit = useKeepValues(action);
  const b = booking;
  return (
    <form method="post" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {b ? <input type="hidden" name="id" value={b.id} /> : null}
      {!b ? (
        <L label="Booked by" className="sm:col-span-2">
          <select name="source" className="input" defaultValue="phone">
            {SOURCES.map(([v, t]) => (
              <option key={v} value={v}>{t}</option>
            ))}
          </select>
        </L>
      ) : null}
      <L label="Room">
        <select name="room" className="input" defaultValue={b?.room ?? "family"}>
          {ROOMS.map((r) => (
            <option key={r.id} value={r.id}>{r.short} (max {r.max})</option>
          ))}
        </select>
      </L>
      <L label="Guests">
        <input name="guests" type="number" min={1} max={60} className="input" defaultValue={b?.guests ?? ""} required />
      </L>
      <L label="Date">
        <input name="date" type="date" className="input" defaultValue={b?.date ?? ""} required />
      </L>
      <L label="Start time">
        <select name="time" className="input" defaultValue={b?.time ?? "15:00"}>
          {TIME_SLOTS.map((t) => (
            <option key={t} value={t}>{fmtTime(t)}</option>
          ))}
        </select>
      </L>
      <L label="Guest name">
        <input name="name" className="input" defaultValue={b?.name ?? ""} required />
      </L>
      <L label="Mobile or Messenger name">
        <input name="contact" className="input" defaultValue={b?.contact ?? ""} placeholder="09XX XXX XXXX" required />
      </L>
      <L label="Email (optional)">
        <input name="email" type="email" className="input" defaultValue={b?.email ?? ""} />
      </L>
      <L label="Occasion">
        <select name="occasion" className="input" defaultValue={b?.occasion ?? "Birthday"}>
          {["Birthday", "Family gathering", "Business meeting", "Training / seminar", "Anniversary", "Despedida", "Other"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </L>
      <L label="Guest’s notes" className="sm:col-span-2">
        <textarea name="notes" rows={2} className="input" defaultValue={b?.notes ?? ""} />
      </L>
      <L label="Staff note (only staff see this)" className="sm:col-span-2">
        <textarea name="staffNote" rows={2} className="input" defaultValue={b?.staffNote ?? ""} placeholder="e.g. Paid ₱2,000 deposit by GCash, wants the corner table" />
      </L>
      {!b ? (
        <L label="Status">
          <select name="status" className="input" defaultValue="confirmed">
            <option value="confirmed">Confirmed</option>
            <option value="pending">Request (confirm later)</option>
          </select>
        </L>
      ) : null}
      <label className="flex items-center gap-2 self-end text-sm">
        <input type="checkbox" name="notify" defaultChecked className="size-4 accent-[var(--color-berry)]" />
        {b ? "Text / email the guest if the date or time changes" : "Text / email the guest a confirmation"}
      </label>
      <div className="grid gap-3 sm:col-span-2">
        <Msg r={state} />
        <button className="btn btn-berry justify-self-start" disabled={pending}>
          {pending ? "Saving…" : b ? "Save changes" : "Add booking"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- cake orders ---------------- */
export type OrderInput = { id: string; ref: string; item: string; size: string; qty: number; pickupDate: string; pickupTime: string; dedication?: string | null; name: string; mobile: string; email?: string | null; notes?: string | null; staffNote?: string | null; price?: number | null; status: string };

export function OrderEditor({ order }: { order?: OrderInput }) {
  return (
    <Modal
      label={order ? "Edit cake order" : "Add a cake order"}
      title={order ? `Edit order ${order.ref}` : "Add a cake order"}
      trigger={(open) =>
        order ? (
          <button type="button" className="btn btn-white btn-sm !px-3 !py-1.5" onClick={open}>
            <Icon name="edit" size={14} /> Edit
          </button>
        ) : (
          <button type="button" className="btn btn-gold btn-sm" onClick={open}>
            <Icon name="plus" size={16} /> Add a cake order
          </button>
        )
      }
    >
      {(close) => <OrderForm order={order} onDone={close} />}
    </Modal>
  );
}
function OrderForm({ order, onDone }: { order?: OrderInput; onDone: () => void }) {
  const [state, action, pending] = useActionState(async (p: Result, f: FormData) => {
    const r = await saveOrder(p, f);
    if (r.ok) setTimeout(onDone, 900);
    return r;
  }, init);
  const submit = useKeepValues(action);
  const o = order;
  const [size, setSize] = useState(o?.size ?? "whole");
  return (
    <form method="post" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {o ? <input type="hidden" name="id" value={o.id} /> : null}
      {!o ? (
        <L label="Ordered by" className="sm:col-span-2">
          <select name="source" className="input" defaultValue="phone">
            {SOURCES.map(([v, t]) => (
              <option key={v} value={v}>{t}</option>
            ))}
          </select>
        </L>
      ) : null}
      <L label="Type">
        <select name="size" className="input" value={size} onChange={(e) => setSize(e.target.value)}>
          {CAKE_SIZES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </L>
      {size === "whole" ? (
        <L label="Flavour">
          <select name="item" className="input" defaultValue={o?.size === "whole" ? o.item : CAKE_FLAVOURS[0]}>
            {CAKE_FLAVOURS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </L>
      ) : (
        <p className="self-end text-xs text-muted">Write the flavours for the box in the notes.</p>
      )}
      <L label="How many">
        <input name="qty" type="number" min={1} max={20} className="input" defaultValue={o?.qty ?? 1} required />
      </L>
      <L label="Total price (₱)">
        <input name="price" inputMode="numeric" className="input" defaultValue={o?.price ?? ""} placeholder="Leave empty if not set yet" />
      </L>
      <L label="Pickup date">
        <input name="pickupDate" type="date" className="input" defaultValue={o?.pickupDate ?? ""} required />
      </L>
      <L label="Pickup time">
        <select name="pickupTime" className="input" defaultValue={o?.pickupTime ?? "15:00"}>
          {PICKUP_TIMES.map((t) => (
            <option key={t} value={t}>{fmtTime(t)}</option>
          ))}
        </select>
      </L>
      <L label="Message on the cake" className="sm:col-span-2">
        <input name="dedication" maxLength={60} className="input" defaultValue={o?.dedication ?? ""} />
      </L>
      <L label="Guest name">
        <input name="name" className="input" defaultValue={o?.name ?? ""} required />
      </L>
      <L label="Mobile number">
        <input name="mobile" inputMode="tel" className="input" defaultValue={o?.mobile ?? ""} placeholder="09171234567" required />
      </L>
      <L label="Email (optional)">
        <input name="email" type="email" className="input" defaultValue={o?.email ?? ""} />
      </L>
      <label className="flex items-center gap-2 self-end text-sm">
        <input type="checkbox" name="allowMonday" className="size-4" /> Special opening (allow a Monday)
      </label>
      <L label="Guest’s notes" className="sm:col-span-2">
        <textarea name="notes" rows={2} className="input" defaultValue={o?.notes ?? ""} />
      </L>
      <L label="Staff note (only staff see this)" className="sm:col-span-2">
        <textarea name="staffNote" rows={2} className="input" defaultValue={o?.staffNote ?? ""} placeholder="e.g. Paid in full by GCash, ref 1234" />
      </L>
      {!o ? (
        <L label="Status">
          <select name="status" className="input" defaultValue="confirmed">
            <option value="confirmed">Confirmed (price agreed)</option>
            <option value="new">New (confirm later)</option>
          </select>
        </L>
      ) : null}
      <label className="flex items-center gap-2 self-end text-sm">
        <input type="checkbox" name="notify" defaultChecked className="size-4 accent-[var(--color-berry)]" />
        {o ? "Text / email the guest if the pickup changes" : "Text / email the guest a confirmation"}
      </label>
      <div className="grid gap-3 sm:col-span-2">
        <Msg r={state} />
        <button className="btn btn-berry justify-self-start" disabled={pending}>
          {pending ? "Saving…" : o ? "Save changes" : "Add order"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- menu ---------------- */
export function MenuAddForm({ categoryId, groups }: { categoryId: string; groups: string[] }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(async (p: Result, f: FormData) => {
    const r = await addMenuItem(p, f);
    if (r.ok) ref.current?.reset();
    return r;
  }, init);
  return (
    <details className="border-t border-line px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-berry">
        <Icon name="plus" size={14} className="inline" /> Add a new item to this section
      </summary>
      <form ref={ref} action={action} className="mt-3 grid gap-3 md:grid-cols-2">
        <input type="hidden" name="categoryId" value={categoryId} />
        <L label="Name">
          <input name="name" className="input" required placeholder="e.g. Mango Graham Cheesecake" />
        </L>
        <L label="Price (₱)">
          <input name="price" inputMode="numeric" className="input" placeholder="Leave empty for “Ask for price”" />
        </L>
        {groups.length > 1 ? (
          <L label="Group">
            <select name="groupName" className="input">
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </L>
        ) : null}
        <L label="Photo (optional, JPG/PNG/WebP, under 4 MB)">
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" />
        </L>
        <L label="Short description (optional)" className="md:col-span-2">
          <input name="description" maxLength={300} className="input" />
        </L>
        <div className="grid gap-2 md:col-span-2">
          <Msg r={state} />
          <button className="btn btn-ink btn-sm justify-self-start" disabled={pending}>
            {pending ? "Adding…" : "Add to menu"}
          </button>
        </div>
      </form>
    </details>
  );
}

export function MenuPhoto({ itemKey, imageUrl, custom }: { itemKey: string; imageUrl?: string | null; custom?: boolean }) {
  const [state, action, pending] = useActionState(setMenuPhoto, init);
  const [busy, start] = useTransition();
  const [r, setR] = useState<Result>({});
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pb-3 text-xs">
      {imageUrl ? (
        <span className="relative size-10 overflow-hidden rounded-lg ring-1 ring-line">
          <Image src={imageUrl} alt="" fill unoptimized sizes="40px" className="object-cover" />
        </span>
      ) : null}
      <form ref={form} action={action}>
        <input type="hidden" name="key" value={itemKey} />
        <input ref={input} name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={() => form.current?.requestSubmit()} />
        <button type="button" className="btn btn-white btn-sm !px-2.5 !py-1 !text-xs" disabled={pending} onClick={() => input.current?.click()}>
          <Icon name="plus" size={12} /> {pending ? "Uploading…" : imageUrl ? "Change photo" : "Add photo"}
        </button>
      </form>
      {imageUrl ? (
        <button type="button" className="text-muted underline" disabled={busy} onClick={() => start(async () => setR(await clearMenuPhoto(itemKey)))}>
          Remove photo
        </button>
      ) : null}
      {custom ? (
        <button
          type="button"
          className="font-semibold text-berry underline"
          disabled={busy}
          onClick={() => {
            if (confirm("Remove this item from the menu? This can’t be undone.")) start(async () => setR(await removeMenuItem(itemKey)));
          }}
        >
          Remove item
        </button>
      ) : null}
      <Small r={state.error || state.message ? state : r} />
    </div>
  );
}

/* ---------------- staff accounts ---------------- */
export function StaffAccounts({ rows, meId, isOwner }: { rows: StaffRow[]; meId: string; isOwner: boolean }) {
  return (
    <ul className="divide-y divide-line text-sm">
      {rows.map((x) => (
        <StaffItem key={x.id} x={x} me={x.id === meId} isOwner={isOwner} />
      ))}
    </ul>
  );
}
function StaffItem({ x, me, isOwner }: { x: StaffRow; me: boolean; isOwner: boolean }) {
  const [busy, start] = useTransition();
  const [r, setR] = useState<Result>({});
  const pw = r.data?.password as string | undefined;
  return (
    <li className="grid gap-2 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          <b>{x.name}</b> {me ? <span className="text-xs text-muted">(you)</span> : null}
          <span className="block text-xs text-muted">{x.email}</span>
        </span>
        <span className="flex flex-wrap items-center gap-1.5">
          {x.twoStep ? <span className="st ok !text-[11px]"><Icon name="shield" size={12} /> 2-step</span> : null}
          {x.disabled ? <span className="st bad !text-[11px]">Turned off</span> : null}
          <span className="st mute capitalize">{x.role}</span>
        </span>
      </div>
      {isOwner && !me ? (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="btn btn-white btn-sm !px-3 !py-1.5" disabled={busy} onClick={() => start(async () => setR(await resetStaffPassword(x.id)))}>
            <Icon name="lock" size={14} /> Reset password
          </button>
          <button type="button" className="btn btn-white btn-sm !px-3 !py-1.5" disabled={busy} onClick={() => start(async () => setR(await setStaffDisabled(x.id, !x.disabled)))}>
            {x.disabled ? "Turn back on" : "Turn off account"}
          </button>
          {x.twoStep ? (
            <button
              type="button"
              className="btn btn-white btn-sm !px-3 !py-1.5"
              disabled={busy}
              onClick={() => {
                if (confirm(`Remove 2-step sign-in for ${x.name}? Only do this if they lost their phone.`)) start(async () => setR(await clearStaffTwoStep(x.id)));
              }}
            >
              Remove 2-step (lost phone)
            </button>
          ) : null}
        </div>
      ) : null}
      {pw ? (
        <div className="grid gap-1 rounded-xl bg-cheesecake/60 p-3">
          <span className="text-xs">{r.message}</span>
          <code className="justify-self-start rounded bg-white px-2 py-1 font-mono text-base tracking-wider select-all">{pw}</code>
          <span className="text-[11px] text-muted">Shown only once. Close this page when done.</span>
        </div>
      ) : (
        <Small r={r} />
      )}
    </li>
  );
}

/* ---------------- 2-step sign-in ---------------- */
export function TwoStepCard({ on }: { on: boolean }) {
  const [busy, start] = useTransition();
  const [setup, setSetup] = useState<{ secret: string; svg: string } | null>(null);
  const [code, setCode] = useState("");
  const [r, setR] = useState<Result>({});
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="h4">2-step sign-in</h2>
        <span className={`st ${on ? "ok" : "mute"}`}>{on ? "On" : "Off"}</span>
      </div>
      <p className="text-sm text-muted">Extra protection for your account: after your password, you type a 6-digit code from a free app on your phone (Google Authenticator or Microsoft Authenticator). Strongly recommended for the owner.</p>
      {on ? (
        <div className="flex flex-wrap items-center gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" maxLength={6} placeholder="Code from app" className="input !h-10 !w-40" aria-label="Code from your authenticator app" />
          <button type="button" className="btn btn-white btn-sm" disabled={busy} onClick={() => start(async () => setR(await turnOffTwoStep(code)))}>
            Turn off
          </button>
        </div>
      ) : setup ? (
        <div className="grid gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
          <ol className="grid gap-1 text-sm [&_li]:ml-5 [&_li]:list-decimal">
            <li>Install Google Authenticator or Microsoft Authenticator on your phone.</li>
            <li>In the app, tap “+” and scan this QR code.</li>
            <li>Type the 6-digit code the app shows, then press Confirm.</li>
          </ol>
          <div className="size-44 justify-self-start [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: setup.svg }} />
          <p className="text-xs text-muted">
            Can’t scan? Enter this key in the app: <code className="font-mono select-all">{setup.secret.match(/.{1,4}/g)?.join(" ")}</code>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" maxLength={6} placeholder="6-digit code" className="input !h-10 !w-40" aria-label="6-digit code" />
            <button
              type="button"
              className="btn btn-berry btn-sm"
              disabled={busy}
              onClick={() =>
                start(async () => {
                  const res = await confirmTwoStep(setup.secret, code);
                  setR(res);
                  if (res.ok) setSetup(null);
                })
              }
            >
              Confirm
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-ink btn-sm justify-self-start"
          disabled={busy}
          onClick={() =>
            start(async () => {
              const res = await beginTwoStep();
              if (res.data) setSetup(res.data as { secret: string; svg: string });
              setR({});
            })
          }
        >
          <Icon name="shield" size={16} /> Turn on 2-step sign-in
        </button>
      )}
      <Small r={r} />
    </div>
  );
}

/* ---------------- daily messages ---------------- */
export function RunDailyButton() {
  const [busy, start] = useTransition();
  const [r, setR] = useState<Result>({});
  return (
    <span className="grid justify-items-start gap-1">
      <button type="button" className="btn btn-white btn-sm" disabled={busy} onClick={() => start(async () => setR(await runDailyNow()))}>
        <Icon name="sparkle" size={16} /> {busy ? "Sending…" : "Send today’s summary & reminders now"}
      </button>
      <Small r={r} />
    </span>
  );
}
