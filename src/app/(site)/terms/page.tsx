import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Tbd } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms", description: "Terms for VIP Room bookings, cake orders and the ICH Black Card at Iligan Cheesecake House." };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="28 November 2026"
      intro={<p>These terms explain how bookings, cake orders and the ICH Black Card work at Iligan Cheesecake House. By using this website you agree to them. Our team is always happy to explain anything in person.</p>}
      sections={[
        {
          id: "hours",
          title: "Opening hours",
          body: <p>We’re open Tuesday to Sunday, 11:30 AM to 9:30 PM, and closed on Mondays. Sometimes we open on special occasions; please message us to ask.</p>,
        },
        {
          id: "rooms",
          title: "VIP Room bookings",
          body: (
            <ul>
              <li>Sending a booking request on the website does <b>not</b> confirm it yet. Your booking is confirmed only when our team messages you.</li>
              <li>There is no room fee. Your group spends the room’s amount on food and drinks: Family Room ₱8,000 (₱6,000 for Black Card members), Corporate Room ₱12,000 (₱10,000), Seminar Room ₱20,000 (₱18,000). The whole place for 50–60 guests is ₱50,000, now on promo at ₱40,000–45,000.</li>
              <li>The amount covers the first 4 hours. Each extra hour is ₱1,500.</li>
              <li>
                Deposits, cancellations and changes: <Tbd>deposit amount, cancellation deadline and refund rules</Tbd>
              </li>
            </ul>
          ),
        },
        {
          id: "orders",
          title: "Whole-cake orders",
          body: (
            <ul>
              <li>Please order at least one day before pickup. For same-day cakes, message us first.</li>
              <li>Your order is confirmed only when our team texts or messages you with the price and how to pay. Nothing is charged on the website.</li>
              <li>Prices follow our current menu and promos (for example, the assorted box from ₱3,800, now ₱3,550 on promo).</li>
              <li>
                Payment, changes and cancellations: <Tbd>when payment is due, and the rules for changing or cancelling an order</Tbd>
              </li>
            </ul>
          ),
        },
        {
          id: "black-card",
          title: "ICH Black Card",
          body: (
            <>
              <ul>
                <li>The Black Card costs ₱2,200 and is valid for 1 year from activation.</li>
                <li>You get ₱1,200 back as 3 vouchers of ₱400 each. You can use at most 1 voucher per dine-in visit, and you confirm it with your 4-digit PIN.</li>
                <li>Members get 25% off the Chef VIP Special Menu, and 10% off the regular menu for the member plus up to 4 companions.</li>
                <li>A free Americano or Fruitea on every visit, and a free slice of cheesecake once in your birthday month.</li>
                <li>Black Card rates on the VIP Rooms (₱2,000 less to spend).</li>
                <li>Keep your PIN private. If you forget it, ask our staff at the counter or on Messenger to reset it.</li>
              </ul>
              <p>
                Still to be confirmed by the owner: <Tbd>whether the card can be shared or transferred, refunds, lost-phone help, and what happens to unused vouchers when the card expires</Tbd>
              </p>
            </>
          ),
        },
        {
          id: "offers",
          title: "Offers and prices",
          body: <p>Discounts such as the 5–10% offer apply to selected items only; ask our team for today’s selection. Prices and promos may change; the price at the counter applies.</p>,
        },
        {
          id: "site",
          title: "Using this website",
          body: (
            <p>
              Please use the forms honestly and don’t try to misuse or break the website. Photos and text on this website belong to Iligan Cheesecake House. How we handle your personal information is explained in our <Link href="/privacy" className="font-semibold text-berry">Privacy Policy</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
