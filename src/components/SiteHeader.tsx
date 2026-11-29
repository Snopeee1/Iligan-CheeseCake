"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Logo } from "./ui";
import { LangSwitch, useT } from "./Lang";

// Logo in the middle, links split either side (like a shop sign over the door).
const NAV_L = [
  { href: "/menu", label: "Menu" },
  { href: "/order", label: "Order a cake" },
  { href: "/black-card", label: "Black Card" },
];
const NAV_R = [
  { href: "/events", label: "VIP & Events" },
  { href: "/story", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];
const NAV = [...NAV_L, ...NAV_R, { href: "/#reviews", label: "Reviews" }];

export function SiteHeader() {
  const path = usePathname();
  const t = useT();
  // Menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const setOpen = (v: boolean) => setOpenOn(v ? path : null);
  const hdr = useRef<HTMLElement>(null);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const el = hdr.current;
      if (!el) return;
      const y = scrollY;
      el.dataset.scrolled = String(y > 20);
      el.dataset.hidden = String(y > 400 && y > last + 4);
      if (y < last - 4 || y < 400) el.dataset.hidden = "false";
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="hidden bg-[#1c110c] text-[13px] font-medium text-cream/75 lg:block">
        <div className="wrap flex h-10 items-center justify-between">
          <div className="flex gap-7 whitespace-nowrap">
            <span className="hidden items-center gap-2 xl:inline-flex">
              <Icon name="pin" size={15} className="text-gold" />
              San Miguel Village, Pala-o, Iligan City
            </span>
            <span className="inline-flex items-center gap-2">
              <Icon name="clock" size={15} className="text-gold" />
              {t("Tue–Sun · 11:30am–9:30pm · Closed Mondays")}
            </span>
          </div>
          <div className="flex items-center gap-6 whitespace-nowrap">
            <LangSwitch />
            <a href="tel:+63633023635" className="inline-flex items-center gap-2 hover:text-gold-light">
              <Icon name="phone" size={15} className="text-gold" />
              (063) 302 3635
            </a>
            <Link href="/account" className="inline-flex items-center gap-2 hover:text-gold-light">
              <Icon name="card" size={15} className="text-gold" />
              {t("Member sign in")}
            </Link>
          </div>
        </div>
      </div>
      <header ref={hdr} className="hdr sticky top-0 z-40 border-b border-gold/25 bg-walnut">
        <div className="wrap grid h-[68px] grid-cols-[1fr_auto_1fr] items-center gap-4 md:h-[84px]">
          <div className="flex items-center justify-self-start">
            <button type="button" onClick={() => setOpen(true)} className="grid size-[42px] place-items-center rounded-xl border border-gold/40 text-gold-light lg:hidden" aria-label={t("Open menu")} aria-expanded={open}>
              <Icon name="menu" />
            </button>
            <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] font-semibold whitespace-nowrap text-cream lg:flex xl:gap-8">
              {NAV_L.map((n) => (
                <NavLink key={n.href} href={n.href} path={path} label={t(n.label)} />
              ))}
            </nav>
          </div>
          <Logo priority />
          <div className="flex items-center gap-6 justify-self-end xl:gap-8">
            <nav aria-label="More" className="hidden items-center gap-6 text-[15px] font-semibold whitespace-nowrap text-cream lg:flex xl:gap-8">
              {NAV_R.map((n) => (
                <NavLink key={n.href} href={n.href} path={path} label={t(n.label)} />
              ))}
            </nav>
            <Link href="/contact#inquire" className="grid size-[42px] place-items-center rounded-full bg-gold text-espresso transition hover:-translate-y-0.5" aria-label={t("Order or Ask Us")} title={t("Order or Ask Us")}>
              <Icon name="chat" />
            </Link>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-black/60" aria-label={t("Close menu")} onClick={() => setOpen(false)} />
          <div className="glow-dark absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col gap-6 p-6 shadow-2xl fade-up">
            <div className="flex items-center justify-between gap-2">
              <Logo />
              <LangSwitch className="ml-auto" />
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-xl border border-gold/40 text-gold-light" aria-label={t("Close menu")}>
                <Icon name="x" />
              </button>
            </div>
            <nav className="grid gap-1 text-lg font-semibold">
              {[{ href: "/", label: "Home" }, { href: "/#how-it-works", label: "How it works" }, ...NAV, { href: "/card", label: "Quick links" }].map((n, i) => (
                <Link key={n.href} href={n.href} style={{ animationDelay: `${80 + i * 50}ms` }} className="fade-up flex items-center justify-between rounded-xl px-3 py-3 font-serif text-2xl hover:bg-white/5">
                  {t(n.label)}
                  <Icon name="chevron" size={18} className="text-gold" />
                </Link>
              ))}
            </nav>
            <div className="mt-auto grid gap-3">
              <Link href="/contact#inquire" className="btn btn-gold">
                {t("Order or Ask Us")}
              </Link>
              <Link href="/account" className="btn btn-outline">
                <Icon name="card" />
                {t("Member sign in")}
              </Link>
              <a href="tel:+63633023635" className="text-center text-sm text-cream/70">
                {t("Call {phone}", { phone: "(063) 302 3635" })}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function NavLink({ href, path, label }: { href: string; path: string; label: string }) {
  const on = href === path || (href !== "/" && !href.includes("#") && path.startsWith(href));
  return (
    <Link href={href} className="navlink py-1.5 transition-colors hover:text-gold-light" aria-current={on ? "page" : undefined}>
      {label}
    </Link>
  );
}
