"use client";

import Image from "next/image";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { LiveCategory, LiveItem } from "@/lib/menu";
import { Icon, type IconName } from "./Icon";
import { Photo } from "./ui";

type Meta = Record<string, { icon: string; title: string; em: string; blurb: string }>;
const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;

const BADGE: Record<string, string> = {
  "Basque Golden Creamy Cheesecake": "Signature",
  "ICH Nutella Cheesecake": "ICH Special",
  "Almond Heaven Chocolate Cake": "Limited slices",
  "ICH Heaven Overload Cheesecake": "ICH Original",
  "ICH Lotus Biscoff Dream Cheesecake": "ICH Original",
  "ICH Special Black Forest Cheesecake": "ICH Special",
};
/** Photos for items whose menu.json entry has none yet (older Facebook photos). */
const IMG: Record<string, string> = {
  "ICH Nutella Cheesecake": "menu-nutella-cheesecake",
  "Almond Heaven Chocolate Cake": "menu-almond-heaven-chocolate-cake",
  "Creamy Tuscan Chicken": "menu-creamy-tuscan-chicken",
  "Tonno Alla Griglia": "menu-tonno-alla-griglia",
};

export function MenuBrowser({ menu, meta, isMember }: { menu: LiveCategory[]; meta: Meta; isMember: boolean }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const query = q.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      menu
        .filter((c) => cat === "all" || c.id === cat)
        .map((c) => ({
          ...c,
          groups: c.groups
            .map((g) => ({ ...g, items: g.items.filter((i) => !query || i.name.toLowerCase().includes(query) || i.description?.toLowerCase().includes(query)) }))
            .filter((g) => g.items.length),
        }))
        .filter((c) => c.groups.length),
    [menu, cat, query],
  );
  const total = menu.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.items.length, 0), 0);

  return (
    <>
      <div className="sticky top-[68px] z-30 border-b border-line bg-cream/95 backdrop-blur md:top-[84px]">
        <div className="wrap flex flex-col gap-3 py-3 lg:flex-row lg:items-center">
          <div className="rail -mx-[var(--pad)] flex gap-2 px-[var(--pad)] lg:mx-0 lg:px-0">
            <Tab on={cat === "all"} onClick={() => setCat("all")} icon="grid">
              All · {total}
            </Tab>
            {menu.map((c) => (
              <Tab key={c.id} on={cat === c.id} onClick={() => setCat(c.id)} icon={(meta[c.id]?.icon ?? "grid") as IconName}>
                {c.name} · {c.groups.reduce((m, g) => m + g.items.length, 0)}
              </Tab>
            ))}
          </div>
          <label className="relative lg:ml-auto lg:w-72">
            <span className="sr-only">Search the menu</span>
            <Icon name="search" size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cheesecake, pasta, latte…" className="input !h-11 !rounded-full !bg-white !pl-11" type="search" />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="wrap py-24 text-center">
          <p className="font-serif text-2xl">Nothing matches “{q}”.</p>
          <button className="link mt-3" onClick={() => { setQ(""); setCat("all"); }}>
            Clear search
          </button>
        </div>
      ) : null}

      {filtered.map((c, ci) => {
        const m = meta[c.id];
        return (
          <section key={c.id} id={c.id} className="scroll-mt-40 py-16 md:py-20">
            <div className="wrap">
              <div className="mb-9 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <div className="eyebrow flex items-center gap-2">
                    <Icon name={(m?.icon ?? "grid") as IconName} size={16} /> {String(menu.findIndex((x) => x.id === c.id) + 1).padStart(2, "0")} · {c.name}
                  </div>
                  <h2 className="h2 mt-2">
                    {m?.title} <em>{m?.em}</em>
                  </h2>
                </div>
                {m?.blurb ? <p className="max-w-md text-muted">{m.blurb}</p> : null}
              </div>
              <div className="grid gap-12 md:gap-14">
                {c.groups.map((g) => (
                  <CardGroup key={g.name} g={g} icon={(m?.icon ?? "grid") as IconName} unit={c.id === "signature-cheesecakes" ? "/slice" : ""} showTitle={c.groups.length > 1} isMember={isMember} />
                ))}
              </div>
            </div>
            {ci < filtered.length - 1 ? <div className="wrap"><div className="mt-16 h-px bg-line md:mt-20" /></div> : null}
          </section>
        );
      })}
    </>
  );
}

function Tab({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: IconName; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-ink bg-ink text-cream" : "border-line bg-white hover:border-gold"}`}>
      <Icon name={icon} size={16} />
      {children}
    </button>
  );
}

function PriceTag({ it, unit = "" }: { it: LiveItem; unit?: string }) {
  if (!it.available) return <span className="st bad">Sold out today</span>;
  if (it.price === null) return <span className="tbd">Ask for price</span>;
  return (
    <>
      {it.from ? <small className="mr-1 font-medium text-muted">from</small> : null}
      {peso(it.price)}
      {unit ? <small className="ml-0.5 text-[11px] font-medium opacity-80">{unit}</small> : null}
    </>
  );
}

type Group = { name: string; note?: string; membersOnly?: boolean; items: LiveItem[] };
const photoOf = (it: LiveItem) => it.image ?? IMG[it.name] ?? null;
const GRID = "grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4";

/** One menu group: an optional heading, then a grid of cards. */
function CardGroup({ g, icon, unit, showTitle, isMember }: { g: Group; icon: IconName; unit: string; showTitle: boolean; isMember: boolean }) {
  // groups with at least one photo use photo cards (a tidy placeholder fills the gaps);
  // groups with no photos yet use compact cards, so there are no rows of empty boxes
  const withPhotos = g.items.some((it) => it.imageUrl || photoOf(it));
  if (g.membersOnly) return <VipGroup g={g} icon={icon} withPhotos={withPhotos} isMember={isMember} />;
  return (
    <div>
      {showTitle ? (
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
          <h3 className="h4">{g.name}</h3>
          {g.note ? <p className="text-[13px] text-muted">{g.note}</p> : null}
        </div>
      ) : null}
      <div className={GRID}>
        {g.items.map((it, n) => (
          <div key={it.key} className="fade-up" style={{ animationDelay: `${Math.min(n, 8) * 50}ms` }}>
            {withPhotos ? <PhotoCard it={it} icon={icon} unit={unit} /> : <CompactCard it={it} icon={icon} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function CardImage({ it, icon, dark = false }: { it: LiveItem; icon: IconName; dark?: boolean }) {
  const img = photoOf(it);
  if (it.imageUrl)
    return (
      <div className="ph zoom-img relative aspect-[4/4.2]">
        <Image src={it.imageUrl} alt={it.name} fill unoptimized sizes="(max-width:768px) 50vw, 300px" className="object-cover" />
      </div>
    );
  if (img) return <Photo name={img} alt={it.name} sizes="(max-width:768px) 50vw, 300px" className="zoom-img aspect-[4/4.2]" />;
  return (
    <div className={`grid aspect-[4/4.2] place-content-center justify-items-center gap-1.5 text-center ${dark ? "bg-white/[.06] text-gold-light" : "bg-cheesecake/70 text-gold-deep"}`}>
      <Icon name={icon} size={30} />
      <b className="font-serif text-xl tracking-[.2em]">ICH</b>
      <span className="text-[10px] font-semibold tracking-[.2em] uppercase opacity-70">Photo soon</span>
    </div>
  );
}

function PhotoCard({ it, icon, unit }: { it: LiveItem; icon: IconName; unit: string }) {
  return (
    <article className={`group plate flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-paper ${!it.available ? "opacity-70" : ""}`}>
      <div className="relative">
        <CardImage it={it} icon={icon} />
        {BADGE[it.name] ? <span className="pill light absolute top-3 left-3 !text-[10px]">{BADGE[it.name]}</span> : null}
        <span className={`absolute right-3 -bottom-4 rounded-xl px-3 py-1.5 text-[15px] font-bold shadow-[0_10px_20px_-8px_rgba(143,58,34,.7)] ${it.price && it.available ? "bg-berry text-cream" : "bg-paper text-berry"}`}>
          <PriceTag it={it} unit={unit} />
        </span>
      </div>
      <div className="grid flex-1 content-start gap-1.5 px-4 pt-6 pb-4 md:px-5 md:pb-5">
        <h3 className="font-serif text-lg leading-6 md:text-[22px] md:leading-7">{it.name}</h3>
        {it.description ? <p className="text-[13px] leading-5 text-muted md:text-sm md:leading-[21px]">{it.description}</p> : null}
      </div>
    </article>
  );
}

/** Card for groups without photos yet (e.g. drinks): icon, name, short note and price. */
function CompactCard({ it, icon }: { it: LiveItem; icon: IconName }) {
  return (
    <article className={`group plate flex h-full flex-col gap-3 rounded-[18px] border border-line bg-paper p-4 md:p-5 ${!it.available ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="grid size-10 place-items-center rounded-xl bg-cheesecake text-gold-deep transition duration-300 group-hover:bg-berry group-hover:text-cream">
          <Icon name={icon} size={19} />
        </span>
        <b className="text-[15px] text-berry">
          <PriceTag it={it} />
        </b>
      </div>
      <h3 className="font-serif text-lg leading-6 md:text-xl">{it.name}</h3>
      {it.description ? <p className="text-[13px] leading-5 text-muted">{it.description}</p> : null}
    </article>
  );
}

function VipGroup({ g, icon, withPhotos, isMember }: { g: Group; icon: IconName; withPhotos: boolean; isMember: boolean }) {
  const price = (i: LiveItem) =>
    isMember ? (
      i.price !== null ? peso(i.price) : <span className="tbd">Ask staff</span>
    ) : (
      <span className="inline-flex items-center gap-1.5">
        <Icon name="lock" size={13} /> Members
      </span>
    );
  return (
    <div className="fade-up rounded-[22px] bg-walnut p-5 text-cream md:p-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-gold/25 pb-4">
        <div>
          <h3 className="h4 flex items-center gap-2.5 text-gold-light">
            <Icon name="card" size={22} /> Chef VIP Special Menu
          </h3>
          <p className="mt-1 text-[13px] text-cream/75">{isMember ? "Your member prices · 25% off is applied at the counter" : "Prices shown to signed-in Black Card members · members get 25% off"}</p>
        </div>
        {!isMember ? (
          <div className="flex flex-wrap gap-3">
            <Link href="/account/login?next=/menu" className="btn btn-gold btn-sm">
              <Icon name="lock" /> Sign in to see prices
            </Link>
            <Link href="/black-card" className="btn btn-outline btn-sm">
              Get a Black Card
            </Link>
          </div>
        ) : null}
      </div>
      <div className={GRID}>
        {g.items.map((i) => (
          <article key={i.key} className="group plate flex h-full flex-col overflow-hidden rounded-[18px] border border-gold/30 bg-white/[.04]">
            {withPhotos ? <CardImage it={i} icon={icon} dark /> : null}
            <div className="grid flex-1 content-start gap-2 p-4 md:p-5">
              {!withPhotos ? (
                <span className="grid size-10 place-items-center rounded-xl bg-gold/15 text-gold-light">
                  <Icon name="star" size={18} />
                </span>
              ) : null}
              <h3 className="font-serif text-lg leading-6 md:text-xl">{i.name}</h3>
              {i.description ? <p className="text-[13px] leading-5 text-cream/65">{i.description}</p> : null}
              <b className="mt-auto pt-1 text-[15px] text-gold-light">{price(i)}</b>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
