import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Tbd } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Iligan Cheesecake House collects, uses and protects your personal information, under the Philippine Data Privacy Act of 2012." };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="28 November 2026"
      intro={
        <p>
          Iligan Cheesecake House (“we”, “us”) respects your privacy. This page explains, in plain words, what personal information we collect on this website, why we collect it, and your rights under the Philippine <b>Data Privacy Act of 2012</b> (Republic Act No. 10173).
        </p>
      }
      sections={[
        {
          id: "who",
          title: "Who we are",
          body: (
            <p>
              Iligan Cheesecake House, 0002 Bauhina St. cor. Champaca St., San Miguel Village, Pala-o, Iligan City, Lanao del Norte. Email: iligancheesecakehouse@gmail.com · Phone: (063) 302 3635. Data Protection Officer: <Tbd>name and contact of our Data Protection Officer</Tbd>.
            </p>
          ),
        },
        {
          id: "what",
          title: "What we collect",
          body: (
            <>
              <p>We only ask for what we need to help you:</p>
              <ul>
                <li><b>Messages and inquiries:</b> your name, mobile number or Messenger name, and what you write to us (plus a date and number of guests if you add them).</li>
                <li><b>VIP Room bookings:</b> your name, contact, email (optional), the room, date, time, number of guests, occasion and notes.</li>
                <li><b>Cake orders:</b> your name, mobile number, email (optional), the cake, pickup date and time, the message on the cake and notes.</li>
                <li><b>Black Card:</b> your name, mobile number, email (optional), birth month and day (for your birthday treat), payment method, and a record of your visits, vouchers and perks. Your 4-digit PIN is stored only in scrambled (hashed) form; nobody, including our staff, can read it.</li>
                <li><b>Technical data:</b> your internet address, used briefly to stop spam, and anonymous visit counts (which pages are opened), which do not identify you.</li>
              </ul>
            </>
          ),
        },
        {
          id: "why",
          title: "Why we use it",
          body: (
            <ul>
              <li>To reply to you, confirm bookings and cake orders, and tell you when something changes.</li>
              <li>To run your Black Card: check your card at the counter, track your vouchers and perks, and remind you before it expires.</li>
              <li>To keep the website safe from spam and misuse, and to understand which pages are useful.</li>
            </ul>
          ),
        },
        {
          id: "share",
          title: "Who can see it",
          body: (
            <>
              <p>Only our owner and staff, using a password-protected admin area. We do <b>not</b> sell your information. We use trusted service providers to run the website, who process data only on our behalf:</p>
              <ul>
                <li>Supabase (secure database) and Vercel (website hosting and anonymous visit counts).</li>
                <li>If switched on: an SMS provider and an email provider, to send your confirmations and reminders, and Cloudflare Turnstile, to check that forms are sent by people and not bots.</li>
              </ul>
            </>
          ),
        },
        {
          id: "keep",
          title: "How long we keep it",
          body: (
            <p>
              We keep your information only as long as we need it for the purpose above, or as the law requires (for example, sales records). <Tbd>exact keeping periods for inquiries, bookings, orders and expired Black Card accounts</Tbd>
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <>
              <p>Under the Data Privacy Act you may:</p>
              <ul>
                <li>ask what information we hold about you, and get a copy;</li>
                <li>ask us to correct anything wrong, or to delete your information;</li>
                <li>object to, or withdraw your consent for, how we use it;</li>
                <li>complain to the National Privacy Commission (privacy.gov.ph).</li>
              </ul>
              <p>To do any of these, email iligancheesecakehouse@gmail.com or ask our team at the store.</p>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          body: <p>We only use a cookie to keep you signed in to your Black Card account (or staff to the admin area). Our visit counter does not use cookies and does not track you across other websites.</p>,
        },
        {
          id: "safety",
          title: "Keeping it safe",
          body: <p>The website uses an encrypted connection (https). The database can only be reached by our server with a secret key, and staff sign in with their own passwords. If a data breach ever affects you, we will tell you and the National Privacy Commission as the law requires.</p>,
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: (
            <p>
              If we change this policy, we’ll update the date at the top. See also our <Link href="/terms" className="font-semibold text-berry">Terms</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
