import Link from "next/link";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { Photo, Stars } from "@/components/ui";
import { Coupon, LiveCoupon } from "@/components/Offer";
import { InquiryForm } from "@/components/forms";
import { ContactCards, MapEmbed } from "@/components/Contact";
import { BC_BENEFITS } from "@/components/BlackCardBits";
import { BlackCard3D } from "@/components/motion";
import { d, Marquee, RevealHead } from "@/components/fx";
import { biz, LINKS, peso, ROOMS } from "@/lib/content";
import { getLiveItems } from "@/lib/menu";
import { RestaurantJsonLd } from "@/components/RestaurantJsonLd";
import { FairyLights } from "@/components/decor";
import { HowItWorks } from "@/components/HowItWorks";

export default function Home() {
  return (
    <>
      <RestaurantJsonLd />
      <Hero />
      <Ribbon />
      <Heritage />
      <div className="wrap pt-4 md:pt-8" data-reveal="up">
        <Suspense fallback={<Coupon />}>
          <LiveCoupon />
        </Suspense>
      </div>
      <Suspense fallback={<div className="wrap sec"><div className="skeleton h-[560px]" /></div>}>
        <Cheesecakes />
        <BakedInHouse />
        <Kitchen />
      </Suspense>
      <section className="sec !pt-0" id="how-it-works">
        <div className="wrap">
          <HowItWorks />
        </div>
      </section>
      <BlackCardSection />
      <Rooms />
      <Reviews />
      <Chapters />
      <Visit />
    </>
  );
}

/* ----------------------------------------------------------------- HERO */
function Hero() {
  const facts: [IconName, string, string][] = [
    ["clock", "Tue–Sun", "11:30am – 9:30pm"],
    ["star", `${biz.rating.google} on Google`, `${biz.rating.googleCount} reviews`],
    ["leaf", "Pork-free", "kitchen"],
    ["truck", "Dine-in · Takeout", "Grab · Maxim · Foodpanda"],
  ];
  return (
    <section className="bg-stone pt-4 pb-10 md:pt-6 md:pb-14">
      <div className="wrap">
        <div className="relative grid overflow-hidden rounded-[28px] border border-line bg-paper lg:grid-cols-[1fr_1.05fr]">
          <div className="fade-up relative z-[1] grid content-center gap-6 px-6 py-10 md:px-12 md:py-14 lg:py-20 lg:pr-4">
            <div className="eyebrow flex items-center gap-3 before:h-px before:w-10 before:bg-gold">Iligan City · Since 2016</div>
            <h1 className="text-espresso">
              <span className="block font-sans text-[13px] font-semibold tracking-[.32em] text-berry uppercase md:text-sm">The house of</span>
              <span className="caps-title mt-2 block">Signature</span>
              <em className="block font-serif text-[clamp(52px,7.4vw,104px)] leading-[.95] text-berry">Cheesecakes</em>
            </h1>
            <p className="lead max-w-[460px]">Handcrafted daily, with artisan pastas and signature rice entrées in our European-inspired café in Pala-o. Because life is so cheesy!</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link className="btn btn-berry" href="/menu">
                View the menu <Icon name="arrow" />
              </Link>
              <Link className="u-link text-sm font-semibold tracking-[.14em] text-ink uppercase" href="/events">
                Reserve a VIP Room
              </Link>
            </div>
            <dl className="mt-2 grid max-w-[480px] grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5">
              {facts.map(([icon, a, b]) => (
                <div key={a} className="flex items-start gap-2.5">
                  <Icon name={icon} size={18} className="mt-0.5 shrink-0 text-gold-deep" />
                  <div>
                    <dt className="text-sm font-semibold text-ink">{a}</dt>
                    <dd className="text-xs text-muted">{b}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-auto">
            <Photo name="cake-basque-slice" alt="A slice of Basque Golden Creamy Cheesecake in the dining hall" eager sizes="(max-width: 1024px) 100vw, 640px" className="!absolute inset-0" />
            <div className="stamp absolute top-5 left-5 bg-paper/95 text-berry md:top-8 md:left-8 lg:-left-14 lg:top-1/2 lg:-translate-y-1/2">
              Since
              <b>2016</b>
              Iligan
            </div>
            <figure className="absolute right-4 bottom-4 hidden w-[240px] gap-1.5 rounded-2xl bg-paper/95 px-4 py-3.5 shadow-[var(--shadow-soft)] sm:grid md:right-6 md:bottom-6">
              <span className="text-[13px]"><Stars /></span>
              <blockquote className="font-serif text-[16px] leading-[21px] italic">“one of the best cheesecakes! must visit when in iligan!!”</blockquote>
              <figcaption className="text-xs text-muted">Gyle · Google review</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- RIBBON */
function Ribbon() {
  const a = ["Signature Cheesecakes", "Artisan Pastas", "Signature Rice Entrées", "Coffee & Frappes", "Premier VIP Rooms", "Black Card Members", "Proudly Iligan"];
  return (
    <div className="border-y border-gold/30 bg-walnut py-3.5 text-gold-light">
      <Marquee speed={45}>
        {a.map((t) => (
          <span key={t} className="flex items-center gap-7 font-serif text-lg whitespace-nowrap italic md:text-xl">
            {t} <i className="text-[10px] text-gold not-italic">◆</i>
          </span>
        ))}
      </Marquee>
    </div>
  );
}

/* ------------------------------------------------------------- HERITAGE */
function Heritage() {
  const wall = [
    { img: "storefront-sign-01", cap: "Our storefront, Pala-o", tilt: "-3deg", cls: "aspect-[4/3]" },
    { img: "room-family-sign", cap: "The Family Room", tilt: "2deg", cls: "aspect-[3/4]" },
    { img: "interior-counter-01", cap: "The cake counter", tilt: "-1.5deg", cls: "aspect-[4/3]" },
    { img: "room-family-door", cap: "Etched glass, VIP Room 1", tilt: "3deg", cls: "aspect-[4/3]" },
  ];
  return (
    <section className="relative overflow-hidden border-y border-line bg-cheesecake/50 py-14 md:py-20">
      <div className="wrap">
        <div className="mb-10 flex flex-col items-center gap-4 text-center md:mb-14">
          <span className="stamp text-gold-deep !w-[96px] !rotate-[-6deg]">
            Est.
            <b>2016</b>
          </span>
          <h2 className="caps-sm text-espresso">An Iligan original since 2016</h2>
          <Link href="/story" className="u-link text-sm font-semibold tracking-[.14em] text-berry uppercase">
            See our story
          </Link>
        </div>
        <div className="rail -mx-[var(--pad)] grid auto-cols-[62%] grid-flow-col items-center gap-6 px-[var(--pad)] pb-4 sm:auto-cols-[40%] lg:mx-0 lg:grid-flow-row lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:p-0">
          {wall.map((w, i) => (
            <figure key={w.img} data-reveal="up" style={d(i * 70)} className="grid gap-3">
              <div className="hung" style={{ transform: `rotate(${w.tilt})` }}>
                <Photo name={w.img} alt={w.cap} sizes="(max-width:1024px) 60vw, 300px" className={w.cls} />
              </div>
              <figcaption className="text-center font-serif text-[17px] text-ink italic">{w.cap}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- CHEESECAKES */
const CAKES = [
  { name: "Basque Golden Creamy Cheesecake", img: "cake-basque-slice", tag: "Signature" },
  { name: "Oreo Cheesecake", img: "cake-oreo", tag: "Classic" },
  { name: "ICH Lotus Biscoff Dream Cheesecake", img: "cake-lotus-biscoff", tag: "ICH Special" },
  { name: "Strawberry Cheesecake", img: "cake-strawberry", tag: "Fruity" },
  { name: "Red Velvet Cheesecake", img: "cake-red-velvet", tag: "Favourite" },
  { name: "ICH Special Black Forest Cheesecake", img: "cake-black-forest", tag: "ICH Special" },
];

async function Cheesecakes() {
  const items = await getLiveItems();
  const find = (n: string) => items.find((i) => i.name === n);
  return (
    <section className="sec" id="menu">
      <div className="wrap">
        <div className="head-row">
          <RevealHead align="left" eyebrow="Handcrafted daily" parts={[{ t: "Our signature" }, { t: "cheesecakes", em: true }]} lead="Enjoy a slice with coffee, or take a whole cake home for the table." className="!m-0" />
          <Link className="btn btn-ink" href="/menu">
            Full menu · {items.length} items <Icon name="arrow" />
          </Link>
        </div>
        <div className="rail -mx-[var(--pad)] grid auto-cols-[72%] grid-flow-col gap-4 px-[var(--pad)] pb-4 sm:auto-cols-[42%] md:gap-6 lg:mx-0 lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible lg:p-0">
          {CAKES.map((c, n) => {
            const it = find(c.name);
            return (
              <article key={c.name} data-reveal="up" style={d(n * 60)} className="plate group flex flex-col overflow-hidden rounded-[18px] border border-line bg-paper">
                <div className="relative">
                  <Photo name={c.img} alt={c.name} sizes="(max-width:1024px) 70vw, 400px" className="zoom-img aspect-[4/4.4]" />
                  <span className="absolute top-3 left-3 rounded-full bg-paper/95 px-3 py-1 text-[11px] font-semibold tracking-[.12em] text-ink uppercase">{c.tag}</span>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 px-5 pt-4 pb-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-[22px] leading-[26px]">{c.name}</h3>
                    <b className="shrink-0 text-base text-berry">{it?.price ? peso(it.price) : <span className="tbd">TBD</span>}</b>
                  </div>
                  {it?.description ? <p className="line-clamp-2 text-sm leading-[21px] text-muted">{it.description}</p> : null}
                  <Link href="/contact#inquire" className="mt-auto flex items-center justify-between border-t border-dashed border-line pt-3 text-[13px] font-semibold text-berry">
                    <span className="font-medium text-muted">per slice · dine-in or takeout</span>
                    <span className="inline-flex items-center gap-1 transition-all group-hover:gap-2">
                      Order <Icon name="arrow" size={16} />
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ HANDCRAFTED DAILY */
function BakedInHouse() {
  return (
    <section className="sec !pt-0">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="relative order-last lg:order-first" data-reveal="up">
          <div className="frame arch mx-auto max-w-[460px]">
            <Photo name="cake-basque-whole" alt="A whole Basque cheesecake on a cake stand with a slice in front" sizes="(max-width:1024px) 90vw, 460px" className="arch aspect-[4/5]" />
          </div>
          <span className="stamp absolute top-4 right-2 bg-paper text-berry sm:right-8 lg:-right-4">
            Hand
            <b>crafted</b>
            daily
          </span>
        </div>
        <div>
          <div className="eyebrow">Our cheesecakes</div>
          <h2 className="mt-3 mb-5 text-espresso">
            <span className="caps-sm block">Handcrafted,</span>
            <em className="font-serif text-[clamp(40px,4.6vw,60px)] leading-[1.05] text-berry">every day</em>
          </h2>
          <p className="lead">Every Signature Cheesecake is handcrafted daily. Enjoy a slice with coffee in the café, or take a whole cake home for the table.</p>
          <dl className="mt-8 grid gap-0 border-y border-line">
            {[
              ["Premium cream cheese", "Our Basque is baked to a deep golden finish for a caramelized outside and a creamy middle."],
              ["A flavour for everyone", "From Oreo and Lotus Biscoff to Strawberry, Red Velvet and Black Forest."],
              ["Whole cakes & assorted boxes", "A whole cake in one flavour, or a 4-in-1 or 8-in-1 box. Order a day ahead."],
            ].map(([a, b]) => (
              <div key={a} className="grid gap-1 border-t border-line py-4 first:border-0 sm:grid-cols-[220px_1fr] sm:gap-6">
                <dt className="font-serif text-xl text-ink">{a}</dt>
                <dd className="text-[15px] text-muted">{b}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link className="btn btn-berry" href="/order">
              Order a whole cake <Icon name="arrow" />
            </Link>
            <Link className="u-link text-sm font-semibold tracking-[.14em] text-ink uppercase" href="/menu#signature-cheesecakes">
              See every flavour
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- KITCHEN */
async function Kitchen() {
  const items = await getLiveItems();
  const price = (n: string) => items.find((i) => i.name === n)?.price ?? null;
  const boards: { title: string; sub: string; img: string; alt: string; names: string[] }[] = [
    { title: "Pasta", sub: "Served with garlic baguette", img: "pasta-lasagna", alt: "ICH Signature Four Cheese Lasagna", names: ["ICH Creamy Chicken Carbonara", "ICH Signature Four Cheese Lasagna", "ICH Creamy Chicken Pesto", "Filipino Beef Style Spaghetti"] },
    { title: "Mains", sub: "Signature rice entrées", img: "dish-kare-kare", alt: "ICH Signature Premium Beef Kare-Kare", names: ["Signature Prime Bulalo Steak", "ICH Golden Baked Salmon", "ICH Fire-Kissed Peri-Peri Roasted Half Chicken", "ICH Signature Premium Beef Kare-Kare"] },
    { title: "Breakfast & soup", sub: "All-day plates", img: "soup-bread-bowl", alt: "Truffle Mushroom Soup in a Bread Bowl", names: ["Beef Hungarian Sausage", "ICH Premium Beef Tapa", "Ranch Style Corned Beef", "ICH Signature Truffle Mushroom Soup in a Bread Bowl"] },
  ];
  const drinks = ["Iced Spanish Latte", "Hot Caramel Macchiato", "Matcha Espresso Frappe", "Blueberry Cheesecake Frappe", "Lychee Fruit Tea"];
  return (
    <section className="sec border-y border-line bg-paper">
      <div className="wrap">
        <RevealHead eyebrow="From the kitchen" parts={[{ t: "More than" }, { t: "cheesecake", em: true }]} lead="Artisan pastas, hearty rice plates and all-day breakfast, plated the ICH way." />
        <div className="grid gap-5 md:grid-cols-3 md:gap-7">
          {boards.map((b, n) => (
            <article key={b.title} data-reveal="up" style={d(n * 80)} className="lift group overflow-hidden rounded-[18px] border border-line bg-stone">
              <Photo name={b.img} alt={b.alt} sizes="(max-width:768px) 100vw, 400px" className="zoom-img aspect-square" />
              <div className="px-5 pt-4 pb-4">
                <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                  <h3 className="h4">{b.title}</h3>
                  <span className="text-xs text-muted">{b.sub}</span>
                </div>
                {b.names.map((n2) => (
                  <div key={n2} className="mi">
                    <span className="n">{n2.replace(/^ICH (Signature )?/, "")}</span>
                    <span className="dots-line" />
                    <b>{price(n2) ? peso(price(n2)!) : <span className="tbd">TBD</span>}</b>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div data-reveal="up" className="mt-7 grid gap-6 rounded-[18px] bg-walnut p-6 text-cream md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div>
            <div className="eyebrow">Coffee &amp; drinks</div>
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-serif text-xl italic text-gold-light">
              {drinks.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </p>
            <small className="mt-2 block text-xs text-cream/60">Prices may change. In-store prices can differ from delivery apps.</small>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a className="btn btn-gold" href={LINKS.messenger} target="_blank" rel="noopener noreferrer">
              Order on Messenger
            </a>
            <Link className="btn btn-outline" href="/menu">
              See all drinks
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- BLACK CARD */
function BlackCardSection() {
  return (
    <section className="sec relative overflow-hidden bg-walnut text-cream" id="black-card">
      <FairyLights className="absolute inset-x-0 top-0" swags={5} />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1fr_480px] lg:gap-20">
        <div>
          <RevealHead align="left" eyebrow="Membership" parts={[{ t: "The ICH" }, { t: "Black Card", em: true }]} lead="₱2,200 a year. Member discounts, a free welcome drink or coffee every visit, ₱2,000 off VIP Rooms, and ₱1,200 of your fee comes back as three ₱400 vouchers." className="!mb-8" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {BC_BENEFITS.map((b, i) => (
              <li key={b.t} data-reveal="up" style={d(i * 60)} className="group grid grid-cols-[40px_1fr] items-start gap-3 rounded-2xl border border-gold/25 p-4 transition duration-300 hover:border-gold/70">
                <span className="grid size-10 place-items-center rounded-xl bg-gold/15 text-gold-light transition duration-300 group-hover:bg-gold group-hover:text-espresso">
                  <Icon name={b.icon} size={20} />
                </span>
                <p>
                  <b className="block text-[15px] leading-[21px] font-semibold">{b.t}</b>
                  <span className="text-[13px] leading-[19px] text-cream/65">{b.d}</span>
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link className="btn btn-gold" href="/black-card#apply">
              Get your Black Card <Icon name="arrow" />
            </Link>
            <Link href="/black-card" className="u-link text-sm text-cream/75">
              See every benefit
            </Link>
          </div>
        </div>
        <div data-reveal="scale" className="mx-auto w-full max-w-[440px]">
          <div className="float-y">
            <BlackCard3D />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- ROOMS */
function Rooms() {
  const rooms = ROOMS.slice(0, 3);
  const whole = ROOMS.find((r) => r.id === "exclusive");
  return (
    <section className="sec" id="events">
      <div className="wrap">
        <div className="head-row">
          <RevealHead align="left" eyebrow="Private dining & events" parts={[{ t: "Celebrate" }, { t: "in private", em: true }]} lead="Three VIP Rooms for birthdays, reunions, meetings and seminars. No room fee: your group spends the room’s amount on food and drinks." className="!m-0" />
          <Link className="btn btn-berry" href="/events#book">
            Check availability <Icon name="arrow" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3 md:gap-7">
          {rooms.map((r, n) => (
            <Link key={r.id} href={`/events#${r.id}`} data-reveal="up" style={d(n * 80)} className="lift group overflow-hidden rounded-[18px] border border-line bg-paper">
              {r.image ? <Photo name={r.image} alt={r.name} sizes="(max-width:768px) 100vw, 400px" className="zoom-img aspect-[4/3]" /> : null}
              <div className="grid gap-1 px-5 py-4">
                <small className="text-[11px] font-semibold tracking-[.16em] text-gold-deep uppercase">{r.label}</small>
                <h3 className="h4">{r.name}</h3>
                <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                  <Icon name="users" size={15} /> {r.capacity}
                </span>
                <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-line pt-3">
                  <span className="text-sm">
                    <b className="text-berry">{peso(r.consumable)}</b> <span className="text-muted">food &amp; drinks</span>
                  </span>
                  {r.member ? <span className="text-xs text-muted">Black Card {peso(r.member)}</span> : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
        {whole ? (
          <article data-reveal="up" className="group mt-7 grid overflow-hidden rounded-[18px] bg-walnut text-cream md:grid-cols-[1.1fr_1fr]">
            <Photo name={whole.image ?? "interior-dining-hall-01"} alt="Main dining hall" sizes="(max-width:768px) 100vw, 640px" className="zoom-img min-h-[240px]" />
            <div className="grid content-center gap-3 p-6 md:p-10">
              <div className="eyebrow">Book the whole place · {whole.capacity}</div>
              <h3 className="h3">Main Dining + Seminar Room</h3>
              <p className="text-[15px] text-cream/80">For bigger parties and company events. {peso(whole.consumable)} to spend on food and drinks, now on promo at {whole.promo}.</p>
              <p className="text-sm text-cream/60">Every room includes 4 hours · ₱1,500 per extra hour.</p>
              <div>
                <Link className="btn btn-gold mt-2" href="/events#exclusive">
                  Ask about the whole place <Icon name="arrow" />
                </Link>
              </div>
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- REVIEWS */
function Reviews() {
  const ago: Record<string, string> = { Riamaika: "6 months ago", Nathan: "5 months ago", Sittie: "a year ago", Jeff: "3 months ago", Gyle: "recently", Vien: "2 years ago" };
  const feat = biz.reviews.find((r) => r.name === "Riamaika")!;
  const more = biz.reviews.filter((r) => r.name !== feat.name).slice(0, 3);
  return (
    <section className="sec border-y border-line bg-paper" id="reviews">
      <div className="wrap">
        <RevealHead eyebrow="Loved in Iligan" parts={[{ t: "What our" }, { t: "guests say", em: true }]} />
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-7">
          <figure data-reveal="up" className="relative grid content-between gap-6 overflow-hidden rounded-[22px] bg-walnut px-6 py-8 text-cream md:p-11">
            <span aria-hidden="true" className="pointer-events-none absolute -top-8 right-6 font-serif text-[220px] leading-none text-gold/20">“</span>
            <Stars />
            <blockquote className="relative font-serif text-[22px] leading-8 italic md:text-[26px] md:leading-[38px]">“{feat.text}”</blockquote>
            <figcaption className="flex items-center gap-3.5">
              <span className="grid size-11 flex-none place-items-center rounded-full bg-gold font-serif text-xl text-espresso">{feat.name[0]}</span>
              <span>
                <b className="block text-[15px]">{feat.name}</b>
                <span className="text-xs opacity-70">Google review · {ago[feat.name]}</span>
              </span>
            </figcaption>
          </figure>
          <div className="grid content-start gap-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                [String(biz.rating.google), `Google · ${biz.rating.googleCount} reviews`, LINKS.maps],
                [biz.rating.foodpanda.toFixed(1), `Foodpanda · ${biz.rating.foodpandaCount} reviews`, LINKS.foodpanda],
              ].map(([b, s, href]) => (
                <a key={s} href={href} target="_blank" rel="noopener noreferrer" className="lift grid gap-0.5 rounded-[16px] border border-line bg-stone px-5 py-4 hover:border-gold">
                  <b className="font-serif text-[38px] leading-[42px]">{b}</b>
                  <span className="text-sm"><Stars /></span>
                  <span className="flex items-center gap-1 text-xs text-muted">
                    {s} <Icon name="arrow" size={12} />
                  </span>
                </a>
              ))}
            </div>
            {more.map((r, i) => (
              <figure key={r.name} data-reveal="up" style={d(i * 60)} className="grid gap-2 rounded-[16px] border border-line bg-stone px-5 py-4">
                <blockquote className="line-clamp-3 text-[15px] leading-[23px]">“{r.text.trim()}”</blockquote>
                <figcaption className="text-xs text-muted">
                  <b className="text-ink">{r.name}</b> · Google · {ago[r.name] ?? ""}
                </figcaption>
              </figure>
            ))}
            <a className="link" href={biz.address.googleMaps} target="_blank" rel="noopener noreferrer">
              Read all reviews on Google <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- CHAPTERS */
function Chapters() {
  // tall cake photos go in pairs, so together they fill a wide box without cutting the cakes
  const ch = [
    { imgs: ["room-hall-02"], t: "The House", sub: "Our story since 2016", href: "/story" },
    { imgs: ["cake-lotus-biscoff", "cake-strawberry"], t: "Iconic creations", sub: "Signature cheesecakes & more", href: "/menu" },
    { imgs: ["room-family"], t: "Experiences", sub: "VIP Rooms & celebrations", href: "/events" },
  ];
  return (
    <section aria-label="Discover the house" className="grid xl:grid-cols-3">
      {ch.map((c) => (
        <Link key={c.href} href={c.href} className="chapter group min-h-[340px] md:min-h-[400px] lg:min-h-[520px] xl:min-h-[460px]">
          <div className={`absolute inset-0 -z-[2] grid ${c.imgs.length > 1 ? "grid-cols-2" : ""}`}>
            {c.imgs.map((im) => (
              <Photo key={im} name={im} alt="" sizes={c.imgs.length > 1 ? "(max-width:1280px) 50vw, 17vw" : "(max-width:1280px) 100vw, 34vw"} className="zoom-img size-full" />
            ))}
          </div>
          <div className="grid justify-items-center gap-4 px-6">
            <span className="text-xs font-semibold tracking-[.3em] text-gold-light uppercase">{c.sub}</span>
            <h2 className="caps-sm">{c.t}</h2>
            <span className="btn-paper mt-2 inline-flex items-center transition group-hover:-translate-y-0.5">Discover</span>
          </div>
        </Link>
      ))}
    </section>
  );
}

/* ---------------------------------------------------------------- VISIT */
function Visit() {
  return (
    <section className="sec border-t border-line" id="contact">
      <div className="wrap">
        <RevealHead eyebrow="Visit us" parts={[{ t: "Come" }, { t: "say hello", em: true }]} lead="Order, reserve a table, book a VIP Room or ask about packages. We reply on Messenger and by phone." />
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
          <div data-reveal="up">
            <MapEmbed />
          </div>
          <div data-reveal="up" style={d(80)}>
            <ContactCards />
          </div>
          <div id="inquire" data-reveal="up" className="grid scroll-mt-28 overflow-hidden rounded-[22px] border border-line bg-paper shadow-[var(--shadow-soft)] lg:col-span-2 lg:grid-cols-[320px_1fr]">
            <div className="grid content-start gap-4 bg-walnut p-8 text-cream">
              <div className="eyebrow">Quick inquiry</div>
              <h3 className="h4">Tell us what you’re planning</h3>
              <p className="text-sm text-cream/75">Orders, reservations, VIP Rooms, exclusive bookings, packages or the Black Card. We’ll get back to you on Messenger or by phone.</p>
              <a href={LINKS.messenger} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-2 justify-self-start !py-3">
                <Icon name="chat" /> Chat on Messenger
              </a>
            </div>
            <InquiryForm />
          </div>
        </div>
      </div>
    </section>
  );
}
