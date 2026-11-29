import { Icon } from "./Icon";

export const BC_BENEFITS = [
  { icon: "tag" as const, t: "Member discounts", d: "25% off the Chef VIP Special Menu · 10% off the regular menu for you + up to 4 companions" },
  { icon: "coffee" as const, t: "₱1,200 back in vouchers", d: "3 × ₱400 food & drink vouchers, one per dine-in, PIN-protected" },
  { icon: "home" as const, t: "₱2,000 off VIP Rooms", d: "Spend ₱2,000 less on every private room" },
  { icon: "star" as const, t: "Free every visit", d: "Hot or Cold Americano or Fruitea · a free slice on your birthday month · no minimum spend" },
];

export function CompareTable() {
  const rows: [string, string, string][] = [
    ["Regular menu", "Standard prices", "10% off · you + 4"],
    ["Chef VIP Menu", "Members only", "25% off"],
    ["Family Room", "₱8,000 food & drinks", "₱6,000 food & drinks"],
    ["Corporate Room", "₱12,000 food & drinks", "₱10,000 food & drinks"],
    ["Seminar Room", "₱20,000 food & drinks", "₱18,000 food & drinks"],
    ["Membership", "—", "₱2,200 · ₱1,200 back"],
    ["Validity", "—", "1 year"],
  ];
  return (
    <div className="cmp" role="table" aria-label="Regular guest vs Black Card member">
      <div className="tr" role="row">
        <span role="columnheader" />
        <span role="columnheader">Regular guest</span>
        <span role="columnheader">Black Card member</span>
      </div>
      {rows.map(([a, b, c]) => (
        <div className="tr" role="row" key={a}>
          <b role="rowheader">{a}</b>
          <span role="cell">{b}</span>
          <span role="cell">{c}</span>
        </div>
      ))}
    </div>
  );
}


/** Every benefit exactly as printed on the in-store "Black Card · Premium VIP Benefits" board. */
export const BC_BOARD: { icon: "gift" | "coffee" | "star" | "home" | "tag" | "cal" | "users" | "pin"; t: string; items: string[] }[] = [
  { icon: "gift", t: "Welcome Gift", items: ["Limited Edition VIP Polo Shirt upon registration."] },
  { icon: "coffee", t: "Complimentary Privileges", items: ["Free Welcome Drink or Coffee on every visit.", "Birthday Treat: One Free Slice of Signature Cheesecake."] },
  { icon: "star", t: "Priority Access", items: ["Chef’s VIP Special Menu (25% Off)", "No Waiting Line Policy", "VIP Seating Zone", "Early Access to New Menu Releases", "Pre-Launch Invitations"] },
  { icon: "home", t: "VIP Room Privilege", items: ["₱2,000 Discount on VIP Room Reservations"] },
  { icon: "tag", t: "Dining Privileges", items: ["10%–25% OFF Total Bill", "10% OFF for up to 4 Companions"] },
  { icon: "cal", t: "Anniversary Privilege", items: ["Free Drink & Cheesecake Slice on Card Anniversary"] },
  { icon: "star", t: "Black Card Appreciation Night", items: ["Members-Only Event with Exclusive Tasting & Raffles"] },
  { icon: "users", t: "Referral Privilege", items: ["Refer a Friend, Get Rewards: Limited Edition Tumbler & Cheesecake in a Jar"] },
  { icon: "pin", t: "Multi-Branch Privilege", items: ["VIP Access at All Our Locations Nationwide", "₱1,200 in Vouchers: Three ₱400 Vouchers", "Exclusive Discounts on Every Visit"] },
];

export function BenefitsBoard() {
  return (
    <div className="rounded-[22px] border border-gold/40 bg-walnut p-6 text-cream md:p-9">
      <div className="mb-6 text-center">
        <div className="eyebrow">Black Card</div>
        <h3 className="mt-2 font-serif text-[30px] leading-9 text-gold-light italic">Premium VIP Benefits</h3>
      </div>
      <div className="grid gap-x-10 md:grid-cols-2">
        {BC_BOARD.map((b) => (
          <div key={b.t} className="grid grid-cols-[34px_1fr] gap-3 border-t border-gold/25 py-4">
            <Icon name={b.icon} size={22} className="mt-1 text-gold" />
            <div>
              <b className="font-serif text-xl text-gold-light italic">{b.t}</b>
              <ul className="mt-1 grid gap-0.5 text-[14px] leading-[21px] text-cream/80">
                {b.items.map((x) => (
                  <li key={x}>– {x}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 border-t border-gold/25 pt-4 text-xs text-cream/55">As printed on the benefits board in our café. Ask our team for the full terms.</p>
    </div>
  );
}
