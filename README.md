# Iligan Cheesecake House — website

The official website of **Iligan Cheesecake House**, a cheesecake café & restaurant in Iligan City. *Because Life is so Cheesy!*

Built with **Next.js 16** (App Router, Cache Components), **React 19**, **Tailwind CSS 4** and **Supabase**.

## What's inside

**Public site**
- Home, Menu (search, category filter, sold-out badges), Black Card, VIP Rooms & Events, Contact.
- `/card` — the "One Tap, Whole Access" page that the calling-card QR opens.
- Inquiry form, VIP Room booking request (blocks Mondays and already-booked slots), Black Card application.
- `/order` — whole-cake and assorted-box pre-orders for pickup (at least one day ahead; staff confirm the price).
- Room availability calendar on the booking form (free / partly booked / full / closed Mondays; no guest details shown).
- `/privacy` and `/terms`, plus a required "I agree to the Privacy Policy" box on every form. Details the owner still has to decide are marked **To be confirmed**.
- Spam protection on every form: hidden honeypot, a 3-second timing check, max 5 sends per visitor per form every 10 minutes, and optional Cloudflare Turnstile.
- Friendly error page; server errors send a staff alert (once per 30 minutes per error).
- Vercel Web Analytics and Speed Insights (no cookies; they only collect data once deployed on Vercel).
- **Language switch: English / Filipino / Bisaya** (EN · FIL · BIS in the top bar, the mobile menu and the footer). It translates the menu bar, footer, "How it works" guide, every public form (inquiry, booking, cake order, Black Card application), the room calendar, and the form messages from the server. Longer page text stays in English for now. The choice is remembered in a cookie. Translations live in `src/lib/i18n.ts` (English text is the key) and are **drafts**: have a native Filipino speaker and a native Bisaya speaker from Iligan check them before launch.
- Chef VIP Special Menu prices are only sent to signed-in Black Card members.
- Motion: opening screen, scroll reveals, marquees, 3D tilt cards, a flipping Black Card, hero parallax, gallery lightbox, count-ups. All of it respects `prefers-reduced-motion`.

**Black Card member area** (`/account`)
- Sign in with mobile number (or card number) + 4-digit PIN.
- Digital card with a live QR that changes every 25 seconds, so screenshots can't be reused.
- Voucher balance (3 × ₱400), activity, upcoming bookings, room booking at member rates, change PIN.

**Admin** (`/admin`)
- Dashboard, Counter (scan or type a card; free drink, ₱400 voucher with member PIN, birthday slice), Reservations (7-day room grid, confirm or decline), Black Card members (approve applications, register in store, reset PIN, renew, suspend), Inquiries, Menu (dine-in prices, sold out, hide), Website & staff (offer text, announcement bar, calling-card QR download, staff accounts).
- **Cake orders**: type the total and confirm, then "Cake is ready", then "Picked up". The guest is texted or emailed at each step.
- **Live alerts** while the admin panel is open: a chime, a pop-up and a desktop notification for new bookings, cake orders, inquiries and applications (checked every 30 seconds).
- **Renewals due** on the Black Card page: cards expiring within 30 days, with "Remind" and "Send due reminders". Reminders also go out automatically (see Alerts).
- **Downloads**: a CSV of each list (opens in Excel or Google Sheets, never includes PINs or passwords) and, for the owner, a full JSON backup. `npm run backup` saves the same backup to `backups/` from the command line.
- **Alerts & messages** (Website & staff): which channels are on, a "Send a test alert" button, and a log of every alert and guest message.
- **Bookings and cake orders taken by phone, Messenger or at the counter**: "Add a booking" / "Add a cake order" (they block the calendar like website bookings), plus **Edit** to move a date or time, change guests, cake details or price, and add a staff-only note. The guest is told when a confirmed date or time changes.
- **Menu**: add new items (with an optional photo) to any section, add or change photos on existing items, and remove items added here. Photos must be JPG, PNG or WebP under 4 MB.
- **Staff accounts** (owner): reset a forgotten password (a one-time temporary password is shown), turn off the account of someone who left, and remove 2-step sign-in for someone who lost their phone.
- **2-step sign-in**: anyone can turn it on in Website & staff with a free authenticator app (Google or Microsoft Authenticator). Recommended for the owner.
- **Staff activity log** (owner only): who signed in, confirmed, cancelled or edited bookings and orders, changed prices or photos, used vouchers, reset PINs, and more. Downloadable as CSV.
- **Daily messages**: the owner gets a morning summary (yesterday's sales, today's rooms and cake pickups, what's waiting), and guests get a reminder the day before their booking or pickup. "Send today's summary & reminders now" runs it by hand.

**Black Card members** can also see their cake orders on their dashboard (matched by mobile number) and reset a forgotten PIN themselves with a 6-digit text code at `/account/reset` (needs SMS switched on; otherwise the page tells them to ask staff).

## Getting started

```bash
npm install
npm run setup     # creates .env.local with fresh secrets + demo logins, and seeds data
npm run dev
```

The demo owner login and demo member login are written to `.env.local` (never committed).

### Data store
- With `SUPABASE_URL` and `SUPABASE_SECRET_KEY` set, the site uses the Supabase database. Run `npm run setup` once to create the owner account and demo member there.
- Without them, it falls back to a local file at `data/db.json`. This is for offline development only, because serverless hosts don't keep files.

Supabase tables: `staff`, `members`, `applications`, `bookings`, `inquiries`, `activity`, `menu_overrides`, `settings`, `sales`, `orders`, `notifications`, `menu_items`, `audit`, `pin_resets`. Menu photos go to the `menu-photos` storage bucket (offline: `data/uploads`). Row-level security is on with no public policies, so only the server, using the secret key, can read or write.

## Alerts

Staff alerts (new booking, cake order, inquiry, Black Card application, website error) and guest messages (booking confirmed or declined, cake order confirmed, ready or cancelled, Black Card renewal reminders) go to any channel switched on in the environment variables (see `.env.example`). Every channel is optional. With none set, nothing is sent, and each alert is saved in **Admin → Website & staff → Alerts & messages**.

| Channel | Who it reaches | Variables |
|---|---|---|
| Telegram (free) | the staff group chat | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` |
| Email (Resend) | staff, and guests who left an email | `RESEND_API_KEY`, `ALERT_FROM_EMAIL`, `STAFF_ALERT_EMAILS` |
| SMS (Semaphore, PH) | guests' mobile numbers, and staff | `SEMAPHORE_API_KEY`, `SEMAPHORE_SENDER_NAME`, `STAFF_ALERT_MOBILES` |

**Daily job:** set `CRON_SECRET`, then have a schedule call `GET /api/cron/reminders` once every morning (e.g. 8:00 AM Manila) with the header `Authorization: Bearer <CRON_SECRET>` (on Vercel, a daily Schedule or Cron Job does this). It sends the owner's morning summary, day-before reminders for confirmed bookings and cake pickups, and Black Card renewal reminders (30 days and 7 days before a card expires, and once in the first 14 days after). Each message is sent once; one that couldn't be delivered (no SMS yet) is tried again the next day.

**Telegram alerts (free, recommended first):**
1. In Telegram, open **@BotFather**, send `/newbot`, and follow the steps. Copy the token it gives you.
2. Add it to `.env.local` as `TELEGRAM_BOT_TOKEN=...` (never share it in chat or commit it).
3. Create a staff group (or use an existing one), add the bot, and send any message in the group.
4. Run `npm run telegram`: it shows the group's `TELEGRAM_CHAT_ID=...` line. Add that line to `.env.local`.
5. Run `npm run telegram -- test` to send a test message, then restart the site. On Vercel, add both values under Settings → Environment Variables.

**Bot check (Cloudflare Turnstile, free):**
1. Sign in at dash.cloudflare.com → Turnstile → Add widget. Name it "ICH website", add the hostnames (`iligan-cheesecake-house.vercel.app`, the custom domain later, and `localhost` for testing), widget mode "Managed".
2. Put the keys in `.env.local` (and Vercel): `NEXT_PUBLIC_TURNSTILE_SITE_KEY=...` and `TURNSTILE_SECRET_KEY=...`. The site key is built into the page, so rebuild/redeploy after adding it.
3. To test without an account, Cloudflare's official test keys work on localhost: site key `1x00000000000000000000AA` with secret `1x0000000000000000000000000000000AA` (always passes) or `2x0000000000000000000000000000000AA` (always fails). Never use these in production.

## Going live with these features

1. Run `supabase/migrations/20261128_orders_alerts.sql`, then `supabase/migrations/20261129_staff_menu_audit.sql`, once each in the Supabase SQL Editor. Together they add the `orders`, `notifications`, `menu_items`, `audit` and `pin_resets` tables, new columns on `bookings`, `orders`, `staff` and `menu_overrides`, and the public `menu-photos` storage bucket. Deploy only after this, or bookings, cake orders and staff sign-in will fail.
2. Add any alert variables in Vercel → Settings → Environment Variables (optional).
3. Deploy, then send a test cake order and a test booking, and press "Send a test alert".
4. Ask the owner to fill in every **To be confirmed** item on `/privacy` and `/terms` (and ideally have a lawyer review them).

## Still waiting on the client
- New logo files.
- Dine-in price list and drink sizes (from the calling-card menu). These can also be entered in **Admin → Menu**.
- Sir Angelo's phone number and Messenger link.
- Full Black Card perks and terms; Seminar Room photo.
