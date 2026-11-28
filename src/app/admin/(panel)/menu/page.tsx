import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminTitle, Card } from "@/components/AdminBits";
import { MenuRowEditor } from "@/components/AdminClient";
import { MenuAddForm, MenuPhoto } from "@/components/AdminManage";
import { requireStaff } from "@/lib/auth";
import { list } from "@/lib/db";
import { MENU } from "@/lib/content";

export const metadata: Metadata = { title: "Menu" };

export default function MenuAdmin() {
  return (
    <>
      <AdminTitle title="Menu" sub="Update dine-in prices, mark items sold out for today, hide them, add new items and photos. Changes show on the website right away." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Inner />
      </Suspense>
    </>
  );
}

async function Inner() {
  await requireStaff();
  const [overrides, custom] = await Promise.all([list("menu_overrides"), list("menu_items", { order: ["createdAt", "asc"] })]);
  const o = new Map(overrides.map((r) => [r.key, r]));
  return (
    <>
      <p className="ok-msg">
        Prices loaded from the delivery-app menu. Sir Angelo confirmed in-store prices are different — enter the dine-in prices from the calling-card menu here. Chef VIP Special Menu prices are only shown to signed-in Black Card members.
      </p>
      {MENU.map((c) => (
        <Card key={c.id} title={c.name}>
          {c.groups.map((g, gi) => {
            const added = custom.filter((r) => r.categoryId === c.id && (r.groupName ? r.groupName === g.name : gi === 0));
            const rows = [...g.items.map((i) => ({ key: i.key, name: i.name, basePrice: i.price, imageUrl: null as string | null, custom: false })), ...added.map((r) => ({ key: r.key, name: r.name, basePrice: r.price ?? null, imageUrl: r.imageUrl ?? null, custom: true }))];
            return (
              <div key={g.name}>
                {c.groups.length > 1 ? (
                  <h3 className={`px-4 pt-3 pb-1 text-xs font-semibold tracking-[.14em] uppercase ${g.membersOnly ? "text-berry" : "text-muted"}`}>
                    {g.name}
                    {g.membersOnly ? " · members-only prices" : ""}
                  </h3>
                ) : null}
                {rows.map((i) => {
                  const ov = o.get(i.key);
                  return (
                    <div key={i.key} className="border-b border-line last:border-0 [&>form]:border-0">
                      <MenuRowEditor itemKey={i.key} name={i.custom ? `${i.name} · added here` : i.name} basePrice={i.custom ? null : i.basePrice} price={ov?.price ?? i.basePrice} available={ov?.available ?? true} hidden={ov?.hidden ?? false} />
                      <MenuPhoto itemKey={i.key} imageUrl={i.custom ? i.imageUrl : ov?.imageUrl} custom={i.custom} />
                    </div>
                  );
                })}
              </div>
            );
          })}
          <MenuAddForm categoryId={c.id} groups={c.groups.map((g) => g.name)} />
        </Card>
      ))}
    </>
  );
}
