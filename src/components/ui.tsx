import Image from "next/image";
import Link from "next/link";
import { PHOTO_CROP } from "@/lib/content";
import { Icon } from "./Icon";
import { IvyGarland } from "./decor";

/**
 * A photo that fills its box. `focus` keeps the important part in view when the box is
 * a different shape from the photo (CSS object-position, e.g. "50% 65%").
 */
export function Photo({ name, alt = "", className = "", sizes = "100vw", eager = false, crop, focus }: { name: string; alt?: string; className?: string; sizes?: string; eager?: boolean; crop?: string; focus?: string }) {
  const c = crop ?? PHOTO_CROP[name];
  const f = focus ?? PHOTO_FOCUS[name];
  const style = { ...(c ? { "--crop": c } : {}), ...(f ? { "--focus": f } : {}) } as React.CSSProperties;
  return (
    <div className={`ph ${c ? "crop" : ""} ${className}`} style={c || f ? style : undefined}>
      <Image src={`/images/${name}.webp`} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
    </div>
  );
}

/** Where the dish or subject sits in each portrait photo, so wide boxes crop around it. */
const PHOTO_FOCUS: Record<string, string> = {
  "cake-basque-slice": "50% 70%",
  "cake-basque-whole": "50% 60%",
  "cake-oreo": "50% 62%",
  "cake-lotus-biscoff": "50% 55%",
  "cake-strawberry": "50% 62%",
  "cake-red-velvet": "50% 55%",
  "cake-black-forest": "50% 55%",
  "cake-assorted-box": "50% 55%",
  "pasta-lasagna": "50% 50%",
  "dish-kare-kare": "50% 55%",
  "soup-bread-bowl": "50% 62%",
  "room-family-sign": "50% 45%",
};

export function PhotoPlaceholder({ label = "Photo coming soon", className = "", dark = false }: { label?: string; className?: string; dark?: boolean }) {
  return (
    <div
      className={`grid place-items-center text-[11px] font-semibold tracking-[.18em] uppercase ${className}`}
      style={{
        background: dark ? "repeating-linear-gradient(135deg,#221C17 0 10px,#1B1613 10px 20px)" : "repeating-linear-gradient(135deg,#EFE4CF 0 12px,#E8DBC1 12px 24px)",
        color: dark ? "rgba(230,201,135,.6)" : "var(--color-gold-deep)",
      }}
    >
      {label}
    </div>
  );
}

export function SectionHead({ eyebrow, title, lead, align = "center", className = "" }: { eyebrow: string; title: React.ReactNode; lead?: React.ReactNode; align?: "center" | "left"; className?: string }) {
  return (
    <div className={`head ${align === "left" ? "left" : ""} ${className}`}>
      <div className="orn">
        <i />
      </div>
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="h2">{title}</h2>
      {lead ? <p className="lead">{lead}</p> : null}
    </div>
  );
}

/** The client's gold logo on dark backgrounds; a text wordmark on light ones. */
export function Logo({ light = false, href = "/", priority = false }: { light?: boolean; href?: string; priority?: boolean }) {
  if (light) {
    return (
      <Link href={href} className="logo on-light" aria-label="Iligan Cheesecake House home">
        <span className="badge">ICH</span>
        <span className="wm">
          <small>ILIGAN</small>
          <span>Cheesecake House</span>
        </span>
      </Link>
    );
  }
  return (
    <Link href={href} className="block shrink-0" aria-label="Iligan Cheesecake House home">
      <Image src="/images/logo-ich.webp" alt="Iligan Cheesecake House · Since 2016" width={640} height={194} priority={priority} sizes="180px" className="h-[44px] w-auto md:h-[54px]" />
    </Link>
  );
}

export function BlackCard({ name = "BLACK CARD", sub = "MEMBER", footer = "Iligan Cheesecake House", className = "", style }: { name?: string; sub?: string; footer?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`bcard ${className}`} style={style}>
      <div className="top">
        <span className="mono">ICH</span>
        <span className="tier">Premium VIP Member</span>
      </div>
      <span className="chipx" />
      <div>
        <div className="name">{name}</div>
        <div className="sub">
          <span>{footer}</span>
          <span>{sub}</span>
        </div>
      </div>
    </div>
  );
}

export function PageHero({ crumb, eyebrow, title, lead, children, aside }: { crumb: string; eyebrow: string; title: React.ReactNode; lead: React.ReactNode; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-stone">
      <div className="wrap relative grid items-center gap-10 pt-10 pb-14 md:pt-16 md:pb-20 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div className="fade-up">
          <nav aria-label="Breadcrumb" className="mb-5 text-[13px] text-muted">
            <Link href="/" className="hover:text-berry">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-ink">{crumb}</span>
          </nav>
          <div className="eyebrow">{eyebrow}</div>
          <h1 className="h1 mt-4 mb-6 text-espresso">{title}</h1>
          <p className="lead max-w-[560px]">{lead}</p>
          {children}
        </div>
        {aside ? (
          <div className="fade-up hidden lg:block" style={{ animationDelay: "120ms" }}>
            {aside}
          </div>
        ) : null}
      </div>
      <IvyGarland className="absolute inset-x-0 bottom-0 translate-y-1/2 opacity-90" />
    </section>
  );
}

export function Empty({ icon = "inbox", title, children }: { icon?: Parameters<typeof Icon>[0]["name"]; title: string; children?: React.ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-cheesecake text-berry">
        <Icon name={icon} />
      </span>
      <b className="font-serif text-xl">{title}</b>
      {children ? <p className="max-w-sm text-sm text-muted">{children}</p> : null}
    </div>
  );
}

export function Stars({ n = 5 }: { n?: number }) {
  return (
    <span className="stars" aria-label={`${n} out of 5 stars`}>
      {"★".repeat(n)}
    </span>
  );
}
