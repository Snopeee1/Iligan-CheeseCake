import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminTitle, Download } from "@/components/AdminBits";
import { AddStaffForm, CallingCardQr, SettingsForm, StaffPasswordForm } from "@/components/AdminClient";
import { requireStaff } from "@/lib/auth";
import { getSettings, list, usingSupabase } from "@/lib/db";
import { channels } from "@/lib/notify";
import { TestAlertButton } from "@/components/AdminExtras";
import { Icon } from "@/components/Icon";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Website & staff" };

export default function SettingsPage() {
  return (
    <>
      <AdminTitle title="Website & staff" sub="The customer offer, the announcement bar, the calling-card QR, staff accounts, alerts and downloads." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Inner />
      </Suspense>
    </>
  );
}

async function Inner() {
  const me = await requireStaff();
  const [s, staff, log] = await Promise.all([getSettings(), list("staff"), list("notifications", { order: ["createdAt", "desc"], limit: 25 })]);
  const c = channels();
  const ch: [string, boolean, string][] = [
    ["Telegram group", c.telegram, "Free. Instant alerts to the staff group chat."],
    ["Email", c.email, c.email ? `${c.staffEmails} staff address${c.staffEmails === 1 ? "" : "es"} · guest confirmations` : "Staff alerts and guest confirmations by email."],
    ["SMS", c.sms, c.sms ? `${c.staffMobiles} staff number${c.staffMobiles === 1 ? "" : "s"} · guest texts` : "Texts to guests (confirmations, reminders) and staff."],
  ];
  const downloads: [string, string][] = [
    ["Room bookings", "bookings"],
    ["Cake orders", "orders"],
    ["Black Card members", "members"],
    ["Applications", "applications"],
    ["Inquiries", "inquiries"],
    ["Daily sales", "sales"],
    ["Counter activity", "activity"],
    ["Alerts & messages", "notifications"],
  ];
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="grid gap-6">
      <div className="panel">
        {me.role === "owner" ? <SettingsForm s={s} /> : <p className="text-sm text-muted">Only the owner can change the offer and announcement.</p>}
      </div>
      <div className="panel grid gap-4" id="alerts">
        <div>
          <h2 className="h4">Alerts &amp; messages</h2>
          <p className="text-sm text-muted">When a guest books a room, orders a cake, sends an inquiry or applies for a Black Card, staff get an alert. Guests get a text or email when you confirm. While this page is open, the panel also chimes for new requests.</p>
        </div>
        <ul className="grid gap-2">
          {ch.map(([name, on, hint]) => (
            <li key={name} className="flex items-start justify-between gap-3 rounded-xl border border-line px-4 py-3 text-sm">
              <span>
                <b>{name}</b>
                <span className="block text-xs text-muted">{hint}</span>
              </span>
              <span className={`st ${on ? "ok" : "mute"}`}>{on ? "On" : "Not set up"}</span>
            </li>
          ))}
        </ul>
        {!c.telegram && !c.email && !c.sms ? <p className="rounded-xl bg-gold/15 px-4 py-3 text-xs">No channel is set up yet, so alerts are only saved in the list below. Your web developer can switch one on (see the README, section “Alerts”).</p> : null}
        <TestAlertButton />
        <div>
          <h3 className="mb-2 text-sm font-semibold">Latest alerts &amp; messages</h3>
          {log.length ? (
            <ul className="grid max-h-[420px] gap-1.5 overflow-y-auto pr-1">
              {log.map((n) => (
                <li key={n.id} className="rounded-lg bg-[#fffaf0] px-3 py-2 text-xs ring-1 ring-line">
                  <div className="flex items-center justify-between gap-2">
                    <b className="truncate">{n.subject}</b>
                    <span className={`st ${n.status === "sent" ? "ok" : n.status === "failed" ? "bad" : "mute"} !px-2 !py-0.5 !text-[10px]`}>{n.status}</span>
                  </div>
                  <span className="text-muted">
                    {n.audience === "staff" ? "To staff" : "To guest"} · {n.channel === "log" ? "saved only" : n.channel}
                    {n.to ? ` · ${n.to}` : ""} · {fmtDate(n.createdAt, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                  </span>
                  {n.error ? <span className="block text-muted italic">{n.error}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">Nothing yet.</p>
          )}
        </div>
      </div>
      </div>
      <div className="grid gap-6">
        <div className="panel">
          <CallingCardQr url={`${site.replace(/\/$/, "")}/card`} />
        </div>
        <div className="panel grid gap-3">
          <h2 className="h4">Staff accounts</h2>
          <ul className="divide-y divide-line text-sm">
            {staff.map((x) => (
              <li key={x.id} className="flex justify-between py-2.5">
                <span>
                  <b>{x.name}</b> <span className="text-muted">· {x.email}</span>
                </span>
                <span className="st mute capitalize">{x.role}</span>
              </li>
            ))}
          </ul>
          {me.role === "owner" ? <AddStaffForm /> : null}
        </div>
        <div className="panel">
          <StaffPasswordForm />
        </div>
        <div className="panel grid gap-4">
          <div>
            <h2 className="h4">Downloads &amp; backup</h2>
            <p className="text-sm text-muted">CSV files open in Excel or Google Sheets. PINs and passwords are never included.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {downloads.map(([label, t]) => (
              <Download key={t} table={t} className="btn btn-white btn-sm">
                <Icon name="download" size={14} /> {label}
              </Download>
            ))}
          </div>
          {me.role === "owner" ? (
            <div className="grid gap-2 rounded-xl bg-cheesecake/50 p-4 text-sm">
              <b>Full backup (owner only)</b>
              <span className="text-muted">One file with everything, to keep somewhere safe (e.g. Google Drive) once a week. Keep it private: it holds members’ details.</span>
              <Download table="backup" className="btn btn-ink btn-sm justify-self-start">
                <Icon name="shield" size={14} /> Download full backup
              </Download>
            </div>
          ) : null}
        </div>
        <p className="text-xs text-muted">Data store: {usingSupabase() ? "Supabase (live database)" : "local file (development) — add the Supabase secret key to go live"}.</p>
      </div>
    </div>
  );
}
