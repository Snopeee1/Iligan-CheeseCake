import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { PinResetForm } from "@/components/AuthForms";
import { FairyLights } from "@/components/decor";

export const metadata: Metadata = { title: "Forgot my PIN", robots: { index: false } };

export default function ResetPin() {
  return (
    <main className="grid min-h-dvh bg-cream">
      <header className="bg-walnut text-cream relative flex h-20 items-center justify-between overflow-hidden px-6">
        <FairyLights className="absolute inset-x-0 top-0 opacity-80" swags={4} sag={14} />
        <span className="relative">
          <Logo href="/" />
        </span>
        <Link href="/account/login" className="relative inline-flex items-center gap-1.5 text-sm text-cream/80 hover:text-gold-light">
          <Icon name="back" size={16} /> Sign in
        </Link>
      </header>
      <section className="grid content-start justify-items-center px-5 py-12">
        <div className="panel grid w-full max-w-[460px] gap-6">
          <div>
            <div className="eyebrow">Black Card</div>
            <h1 className="h3 mt-1.5">Forgot your PIN?</h1>
            <p className="mt-1 text-[15px] text-muted">We’ll text a 6-digit code to the mobile number on your Black Card. Then you choose a new PIN.</p>
          </div>
          <PinResetForm />
          <p className="text-xs text-muted">No phone with you, or the number changed? Ask our staff at the counter to reset your PIN.</p>
        </div>
      </section>
    </main>
  );
}
