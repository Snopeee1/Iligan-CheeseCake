import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { BlackCard, Photo } from "@/components/ui";
import { d } from "@/components/fx";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { IvyGarland } from "@/components/decor";
import { biz } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Story",
  description: "Iligan Cheesecake House: a European-inspired cheesecake café and restaurant in San Miguel Village, Pala-o, Iligan City, since 2016.",
};

const CREATIONS = [
  { img: "cake-basque-slice", name: "Basque Golden Creamy", tilt: "-2deg" },
  { img: "cake-lotus-biscoff", name: "ICH Lotus Biscoff Dream", tilt: "1.5deg" },
  { img: "cake-black-forest", name: "ICH Special Black Forest", tilt: "-1deg" },
  { img: "cake-strawberry", name: "Strawberry", tilt: "2deg" },
];

export default function StoryPage() {
  const facts: [IconName, string, string][] = [
    ["award", "Since 2016", "Proudly Iligan"],
    ["home", "3 VIP Rooms", "Family · Corporate · Seminar"],
    ["leaf", "Pork-free", "kitchen"],
    ["star", `${biz.rating.google} on Google`, "Asian Top Choice 2026"],
  ];
  return (
    <>
      {/* chapter opening: one full photo, one title, one button */}
      <section className="chapter min-h-[460px] sm:min-h-[72vh] md:min-h-[86vh]">
        <Photo name="room-hall-02" alt="" eager sizes="100vw" />
        <div className="fade-up grid justify-items-center gap-5 px-6">
          <span className="text-xs font-semibold tracking-[.32em] text-gold-light uppercase">Iligan Cheesecake House</span>
          <h1 className="caps-title max-w-4xl">Handcrafted in Iligan since 2016</h1>
          <a href="#house" className="btn-paper mt-3 inline-flex items-center gap-2">
            Discover <Icon name="down" size={16} />
          </a>
        </div>
      </section>

      {/* THE HOUSE */}
      <section id="house" className="sec relative scroll-mt-20 overflow-hidden bg-paper">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[460px_1fr] lg:gap-20">
          <div className="relative mx-auto h-[440px] w-full max-w-[420px] md:h-[540px]">
            <div data-reveal="up" className="frame arch absolute top-0 left-0 h-[86%] w-[74%]">
              <Photo name="room-family-sign" alt="The Family Room wall with the Iligan Cheesecake House sign" sizes="320px" className="arch size-full" />
            </div>
            <div data-reveal="up" style={d(120)} className="frame absolute right-0 bottom-0 w-[50%] rotate-[3deg]">
              <Photo name="storefront-sign-01" alt="The storefront sign" sizes="220px" className="aspect-[4/3]" />
            </div>
          </div>
          <div>
            <div className="eyebrow">Chapter I · The House</div>
            <h2 className="caps-sm mt-4 mb-6 text-espresso">A little piece of Europe in Iligan</h2>
            <p className="lead">
              Iligan Cheesecake House is a cheesecake café and restaurant in San Miguel Village, Pala-o. We bake handcrafted Signature Cheesecakes and serve Artisan Pastas and Signature Rice Entrées in a European-inspired space: brick walls, paintings and garden seating.
            </p>
            <p className="lead mt-4">Whether it’s a simple coffee date, family bonding or a special celebration, we’re here to make every visit memorable.</p>
            <p className="mt-8 font-serif text-[28px] leading-9 text-berry italic">“Because Life is so Cheesy!”</p>
          </div>
        </div>
      </section>

      <section className="border-y border-gold/30 bg-walnut py-10 text-cream">
        <dl className="wrap grid grid-cols-2 gap-8 md:grid-cols-4">
          {facts.map(([icon, a, b]) => (
            <div key={a} className="grid justify-items-center gap-2 text-center">
              <Icon name={icon} size={24} className="text-gold" />
              <dt className="font-serif text-2xl text-gold-light">{a}</dt>
              <dd className="text-xs tracking-wider text-cream/65 uppercase">{b}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ICONIC CREATIONS */}
      <section className="sec bg-cheesecake/40">
        <div className="wrap">
          <div className="mb-12 grid justify-items-center gap-3 text-center">
            <div className="eyebrow">Chapter II · Iconic creations</div>
            <h2 className="caps-sm text-espresso">Signature cheesecakes</h2>
            <p className="lead max-w-xl">Handcrafted daily. A slice with coffee, a whole cake for the family, or an assorted box to share.</p>
          </div>
          <div className="grid grid-cols-2 gap-6 md:gap-10 lg:grid-cols-4">
            {CREATIONS.map((c, i) => (
              <Link key={c.img} href="/menu#signature-cheesecakes" data-reveal="up" style={d(i * 70)} className="grid gap-3">
                <div className="hung" style={{ transform: `rotate(${c.tilt})` }}>
                  <Photo name={c.img} alt={`${c.name} Cheesecake`} sizes="(max-width:1024px) 45vw, 280px" className="aspect-[3/4]" />
                </div>
                <span className="text-center font-serif text-lg text-ink italic">{c.name}</span>
              </Link>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-4">
            <Link className="btn btn-berry" href="/menu">
              See the full menu <Icon name="arrow" />
            </Link>
            <Link className="u-link self-center text-sm font-semibold tracking-[.14em] text-ink uppercase" href="/order">
              Order a whole cake
            </Link>
          </div>
        </div>
      </section>

      {/* EXPERIENCES */}
      <section className="sec relative">
        <IvyGarland className="absolute inset-x-0 top-0 -translate-y-1/2" />
        <div className="wrap">
          <div className="mb-12 grid justify-items-center gap-3 text-center">
            <div className="eyebrow">Chapter III · Experiences</div>
            <h2 className="caps-sm text-espresso">Celebrate with us</h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            <Link href="/events" data-reveal="up" className="chapter group min-h-[320px] rounded-[22px] md:min-h-[420px]">
              <Photo name="room-corporate-02" alt="" sizes="(max-width:1024px) 100vw, 640px" className="zoom-img" />
              <div className="grid justify-items-center gap-3 px-6">
                <span className="text-xs font-semibold tracking-[.3em] text-gold-light uppercase">Family · Corporate · Seminar</span>
                <h3 className="caps-sm">The VIP Rooms</h3>
                <p className="max-w-sm text-[15px] text-paper/85">Private rooms for 8 to 30 guests. No room fee: your group spends the room’s amount on food and drinks.</p>
                <span className="btn-paper mt-2">Discover</span>
              </div>
            </Link>
            <Link href="/black-card" data-reveal="up" style={d(100)} className="group grid min-h-[420px] content-center justify-items-center gap-5 rounded-[22px] bg-walnut px-6 py-12 text-center text-cream">
              <div className="w-full max-w-[340px] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-[-2deg]">
                <BlackCard />
              </div>
              <span className="text-xs font-semibold tracking-[.3em] text-gold-light uppercase">Membership</span>
              <h3 className="caps-sm">The Black Card</h3>
              <span className="btn-paper">Discover</span>
            </Link>
          </div>
        </div>
      </section>

      {/* INSIDE */}
      <section className="sec !pt-0">
        <div className="wrap">
          <div className="mb-10 grid justify-items-center gap-3 text-center">
            <div className="eyebrow">Inside the House</div>
            <h2 className="caps-sm text-espresso">Stone, ivy &amp; fairy lights</h2>
            <p className="text-muted">Tap a photo to see it bigger.</p>
          </div>
          <GalleryLightbox
            items={[
              { img: "room-hall", cap: "Seminar Room", cls: "col-span-2 row-span-2 xl:col-span-1" },
              { img: "room-family", cap: "The Family Room" },
              { img: "room-corporate-03", cap: "The Corporate Room", cls: "row-span-2 xl:col-start-3 xl:row-start-1" },
              { img: "interior-dining-hall-01", cap: "Main dining hall" },
            ]}
          />
          <div className="mt-12 flex justify-center">
            <Link className="btn btn-ink" href="/contact">
              Plan your visit <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
