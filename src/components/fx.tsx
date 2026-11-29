import { Fragment, useId } from "react";

/** Infinite marquee. Content is duplicated so the loop is seamless. */
export function Marquee({ children, speed = 38, gap = 28, reverse = false, className = "" }: { children: React.ReactNode; speed?: number; gap?: number; reverse?: boolean; className?: string }) {
  return (
    <div className={`marquee ${reverse ? "reverse" : ""} ${className}`} style={{ "--speed": `${speed}s`, "--gap": `${gap}px` } as React.CSSProperties}>
      <div className="marquee__track">{children}</div>
      <div className="marquee__track" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

/**
 * Headline whose parts with em: true render in <em>. (Used to animate word by word; now one light fade.)
 * e.g. <Words as="h2" className="h2" parts={[{ t: "Made fresh," }, { t: "served with love", em: true }]} />
 */
export function Words({ parts, as: Tag = "h2", className = "", auto = false }: { parts: { t: string; em?: boolean }[]; as?: "h1" | "h2" | "h3" | "p"; className?: string; delay?: number; auto?: boolean }) {
  return (
    <Tag className={className} data-reveal={auto ? undefined : "up"}>
      {parts.map((p, pi) => (
        <Fragment key={pi}>
          {pi ? " " : null}
          {p.em ? <em>{p.t}</em> : p.t}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Rotating circular text badge. */
export function SpinBadge({ text, center, className = "", solid = false }: { text: string; center: React.ReactNode; className?: string; solid?: boolean }) {
  const id = useId().replace(/:/g, "");
  // `relative` would override a caller's `absolute` placement, so only add it when not positioned
  const pos = /\b(absolute|fixed)\b/.test(className) ? "" : "relative";
  return (
    <div className={`${pos} grid place-items-center ${solid ? "rounded-full bg-espresso/80 shadow-[0_10px_30px_rgba(0,0,0,.45)] ring-1 ring-gold/40 backdrop-blur-sm" : ""} ${className}`}>
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <path id={`c${id}`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text fill="currentColor" fontSize="15" fontWeight="600" letterSpacing="5" fontFamily="var(--font-dm), sans-serif">
          <textPath href={`#c${id}`}>{text}</textPath>
        </text>
      </svg>
      <div className="relative">{center}</div>
    </div>
  );
}

/** Section head with ornament + word reveal. */
export function RevealHead({ eyebrow, parts, lead, align = "center", className = "" }: { eyebrow: string; parts: { t: string; em?: boolean }[]; lead?: React.ReactNode; align?: "center" | "left"; className?: string }) {
  return (
    <div className={`head ${align === "left" ? "left" : ""} ${className}`} data-reveal="up">
      <div className="orn">
        <i />
      </div>
      <div className="eyebrow">{eyebrow}</div>
      <Words parts={parts} className="h2" auto />
      {lead ? <p className="lead">{lead}</p> : null}
    </div>
  );
}

export const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
