import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Empty } from "@/components/ui";
import { AdminTitle, Card, statusTone, Download } from "@/components/AdminBits";
import { OrderActions } from "@/components/AdminExtras";
import { OrderEditor } from "@/components/AdminManage";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { list } from "@/lib/db";
import { CAKE_SIZES } from "@/lib/content";
import { dayLabel, fmtDate, fmtTime, todayPH } from "@/lib/format";

export const metadata: Metadata = { title: "Cake orders" };
const SRC: Record<string, string> = { phone: "by phone", messenger: "via Messenger", "walk-in": "walk-in", website: "website" };

const FILTERS = [
  ["open", "To do"],
  ["new", "New"],
  ["today", "Pickup today"],
  ["done", "Picked up & cancelled"],
  ["all", "All"],
] as const;

export default function Orders({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <>
      <AdminTitle title="Cake orders" sub="Whole cakes and assorted boxes from the website, phone, Messenger or the counter. Type the total and press Confirm: the guest gets a text. Press “Cake is ready” when it’s boxed.">
        <OrderEditor />
        <Download table="orders" className="btn btn-outline btn-sm">
          <Icon name="download" size={16} /> Download CSV
        </Download>
      </AdminTitle>
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Inner searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Inner({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  await requireStaff();
  const { f = "open" } = await searchParams;
  const all = await list("orders", { order: ["pickupDate", "asc"] });
  const today = todayPH();
  const rows = all.filter((o) =>
    f === "new" ? o.status === "new" : f === "today" ? o.pickupDate === today && !["cancelled", "picked-up"].includes(o.status) : f === "done" ? ["cancelled", "picked-up"].includes(o.status) : f === "all" ? true : ["new", "confirmed", "ready"].includes(o.status),
  );
  if (f === "done" || f === "all") rows.reverse();
  const badge = (k: string) => (k === "new" ? all.filter((o) => o.status === "new").length : k === "today" ? all.filter((o) => o.pickupDate === today && ["confirmed", "ready"].includes(o.status)).length : 0);
  const tone: Record<string, string> = { ...statusTone, new: "pend", confirmed: "info", ready: "ok", "picked-up": "mute", cancelled: "bad" };

  return (
    <>
      <div className="rail flex gap-2">
        {FILTERS.map(([k, label]) => (
          <Link key={k} href={`?f=${k}`} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold ${f === k ? "border-ink bg-ink text-cream" : "border-line bg-white"}`}>
            {label}
            {badge(k) ? <span className="rounded-full bg-gold px-1.5 text-xs text-espresso">{badge(k)}</span> : null}
          </Link>
        ))}
      </div>
      <Card>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="tbl min-w-[960px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Cake</th>
                  <th>Pickup</th>
                  <th>Guest</th>
                  <th className="num">Total</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <b className="font-mono">{o.ref}</b>
                      <span className="block text-xs text-muted">
                        Ordered {fmtDate(o.createdAt, { day: "numeric", month: "short" })}
                        {o.source && o.source !== "website" ? ` · ${SRC[o.source]}` : ""}
                      </span>
                    </td>
                    <td>
                      <b>
                        {o.qty} × {o.item}
                      </b>
                      <span className="block text-xs text-muted">{CAKE_SIZES.find((s) => s.id === o.size)?.label}</span>
                      {o.dedication ? <span className="block text-xs">On the cake: “{o.dedication}”</span> : null}
                      {o.notes ? <span className="block max-w-[260px] text-xs text-muted italic">“{o.notes}”</span> : null}
                      {o.staffNote ? <span className="block max-w-[260px] text-xs font-semibold text-gold-deep">Staff: {o.staffNote}</span> : null}
                    </td>
                    <td className={o.pickupDate === today ? "font-semibold text-berry" : ""}>
                      {o.pickupDate === today ? "Today" : dayLabel(o.pickupDate)}
                      <span className="block text-xs">{fmtTime(o.pickupTime)}</span>
                    </td>
                    <td>
                      {o.name}
                      <a href={`tel:${o.mobile}`} className="block text-xs text-muted hover:text-berry">
                        {o.mobile}
                      </a>
                      {o.email ? <span className="block text-xs text-muted">{o.email}</span> : null}
                    </td>
                    <td className="num">{o.price ? `₱${o.price.toLocaleString("en-PH")}` : <span className="text-xs text-muted">to set</span>}</td>
                    <td>
                      <span className={`st ${tone[o.status]}`}>{o.status.replace("-", " ")}</span>
                    </td>
                    <td>
                      <div className="grid gap-1.5">
                        <OrderActions id={o.id} status={o.status} price={o.price} />
                        {["new", "confirmed", "ready"].includes(o.status) ? (
                          <OrderEditor order={{ id: o.id, ref: o.ref, item: o.item, size: o.size, qty: o.qty, pickupDate: o.pickupDate, pickupTime: o.pickupTime, dedication: o.dedication, name: o.name, mobile: o.mobile, email: o.email, notes: o.notes, staffNote: o.staffNote, price: o.price, status: o.status }} />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty icon="cake" title="No orders here">
            New cake orders from the website’s “Order a cake” page appear here.
          </Empty>
        )}
      </Card>
    </>
  );
}
