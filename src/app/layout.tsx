import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import "./motion.css";
import { OPENING_SCRIPT } from "@/components/Opening";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Two serif files (one weight, upright + italic) and one variable sans file keep the first load light.
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: "600", style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Iligan Cheesecake House — Because Life is so Cheesy!", template: "%s · Iligan Cheesecake House" },
  description:
    "Cheesecake café & restaurant in San Miguel Village, Pala-o, Iligan City. Signature Cheesecakes, Artisan Pastas, Signature Rice Entrées, VIP Rooms and the ICH Black Card.",
  openGraph: { type: "website", siteName: "Iligan Cheesecake House", images: ["/images/cake-basque-slice.webp"] },
};

export const viewport: Viewport = { themeColor: "#24160f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* opening screen timing: once per visit, ends when the page has loaded (1.4s minimum, 3s maximum) */}
        <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
        {/* set <html lang> from the saved language before paint (screen readers, translation tools) */}
        <script dangerouslySetInnerHTML={{ __html: `try{var m=document.cookie.match(/(?:^|; )ich_lang=(fil|ceb)/);if(m)document.documentElement.lang=m[1]}catch(e){}` }} />
      </head>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
