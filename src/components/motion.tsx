"use client";

import { useEffect, useRef, useState } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Number shown as-is (the old count-up animation re-rendered every frame). */
export function Count({ value, suffix = "" }: { value: string; suffix?: string; group?: boolean }) {
  return (
    <span className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

/** Removed: floating gold dust (kept as a no-op so older imports still work). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Dust(props: { className?: string }) {
  return null;
}

/* ------------------------------------------------------------------ */
/* 3D tilt wrapper with glare                                          */
/* ------------------------------------------------------------------ */
export function Tilt({ children, className = "", max = 10, style }: { children: React.ReactNode; className?: string; max?: number; glare?: boolean; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.classList.add("moving");
    el.style.setProperty("--ry", `${(x - 0.5) * max * 2}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * max * 2}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const reset = () => {
    const el = ref.current!;
    el.classList.remove("moving");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return (
    <div ref={ref} className={`tilt relative ${className}`} style={style} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Black Card: 3D tilt + tap to flip                                   */
/* ------------------------------------------------------------------ */
export function BlackCard3D({ name = "BLACK CARD", sub = "MEMBER", className = "", hint = true }: { name?: string; sub?: string; className?: string; hint?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={`grid justify-items-center gap-3 ${className}`}>
      <Tilt max={14} className="w-full max-w-[420px] rounded-[20px]">
        <button type="button" onClick={() => setFlipped((f) => !f)} className={`flip block w-full text-left ${flipped ? "flipped" : ""}`} aria-label={flipped ? "Show card front" : "Show member benefits on the back of the card"}>
          <div className="flip__inner">
            <div className="flip__face bcard">
              <div className="top">
                <span className="mono">ICH</span>
                <span className="tier">Premium VIP Member</span>
              </div>
              <span className="chipx" />
              <div>
                <div className="name">{name}</div>
                <div className="sub">
                  <span>Iligan Cheesecake House</span>
                  <span>{sub}</span>
                </div>
              </div>
            </div>
            <div className="flip__face flip__back bcard !justify-center gap-[3cqw]">
              <div className="top">
                <span className="tier">Member benefits</span>
                <span className="mono !text-[5cqw]">ICH</span>
              </div>
              <ul className="relative grid gap-[1.6cqw] text-[max(11px,3.3cqw)] leading-tight text-cream/90">
                <li>◆ 25% off Chef VIP Special Menu</li>
                <li>◆ 10% off regular menu · you + 4</li>
                <li>◆ ₱1,200 back · 3 × ₱400 vouchers</li>
                <li>◆ Free Americano or Fruitea every visit</li>
                <li>◆ ₱2,000 off every VIP Room</li>
              </ul>
              <div className="sub">
                <span>₱2,200 · valid 1 year</span>
                <span>Tap to flip</span>
              </div>
            </div>
          </div>
        </button>
      </Tilt>
      {hint ? <span className="text-xs tracking-wider opacity-60">Tap the card to flip it · move your mouse to tilt</span> : null}
    </div>
  );
}

/** Plain wrapper (the mouse-parallax layers were removed for speed). */
export function Parallax({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Back to top                                                         */
/* ------------------------------------------------------------------ */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(scrollY > 900);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" })}
      className={`fixed right-5 bottom-24 z-30 grid size-12 place-items-center rounded-full border border-gold/50 bg-espresso/90 text-gold-light shadow-xl backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:bg-gold hover:text-espresso md:bottom-8 ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
