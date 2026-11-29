import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { PageHero, Photo } from "@/components/ui";
import { CakeOrderForm } from "@/components/forms";
import { LINKS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Order a Whole Cake",
  description: "Pre-order a whole cheesecake or a 4-in-1 / 8-in-1 assorted box from Iligan Cheesecake House for pickup. Order at least one day ahead; we’ll confirm the price with you.",
};

const STEPS: { icon: IconName; t: string; d: string }[] = [
  { icon: "cake", t: "Choose your cake", d: "A whole cake in one flavour, or an assorted box with 4 or 8 flavours." },
  { icon: "cal", t: "Pick a day to collect it", d: "Order at least one day ahead. We’re open Tuesday to Sunday." },
  { icon: "chat", t: "We text you the price", d: "Our team confirms your order, the price and how to pay." },
  { icon: "gift", t: "Pick it up fresh", d: "Show your order number at the counter and enjoy!" },
];

export default function OrderPage() {
  return (
    <>
      <PageHero
        crumb="Order a cake"
        eyebrow="Whole cakes & assorted boxes"
        title={
          <>
            Order a <em>whole cake</em>
          </>
        }
        lead="Birthdays, anniversaries, thank-you gifts: order a whole cheesecake or an assorted box, then pick it up fresh from the store."
        aside={<div className="frame ml-auto max-w-[400px] rotate-[-1.5deg]"><Photo name="cake-assorted-box" alt="An assorted box of cheesecake slices" eager sizes="400px" className="aspect-[4/5]" /></div>}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#order" className="btn btn-gold">
            <Icon name="cake" /> Start my order
          </a>
          <Link href="/menu#signature-cheesecakes" className="btn btn-outline">
            See the flavours
          </Link>
        </div>
      </PageHero>

      <section className="sec !pb-0">
        <div className="wrap">
          <ol className="grid gap-4 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="grid grid-cols-[56px_1fr] items-start gap-4 rounded-[20px] border border-line bg-[#fffaf0] p-5 shadow-[var(--shadow-soft)] md:grid-cols-1">
                <span className="relative grid size-14 place-items-center rounded-full bg-espresso text-gold-light">
                  <Icon name={s.icon} size={24} />
                  <b className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-gold text-xs text-espresso">{i + 1}</b>
                </span>
                <div>
                  <b className="block font-serif text-xl font-semibold">{s.t}</b>
                  <p className="mt-1 text-[15px] leading-6 text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec" id="order">
        <div className="wrap scroll-mt-28">
          <CakeOrderForm />
          <p className="mt-6 text-center text-sm text-muted">
            Need it today, or a big order for an event?{" "}
            <a href={LINKS.messenger} target="_blank" rel="noopener noreferrer" className="font-semibold text-berry underline underline-offset-2">
              Message us on Messenger
            </a>{" "}
            or call{" "}
            <a href={LINKS.phone} className="font-semibold text-berry underline underline-offset-2">
              {LINKS.phoneLabel}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
