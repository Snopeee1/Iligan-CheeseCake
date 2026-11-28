"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";

/** Friendly page when something breaks. The error itself is reported to staff by instrumentation.ts. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = typeof error === "object" && error && "digest" in error ? String((error as { digest?: string }).digest ?? "") : "";
  return (
    <section className="glow-dark grid min-h-[70dvh] place-items-center px-4 py-20 text-center">
      <div className="grid max-w-md justify-items-center gap-5">
        <span className="grid size-16 place-items-center rounded-full bg-gold text-espresso">
          <Icon name="cake" size={30} />
        </span>
        <h1 className="h2 text-cream">Oops, something went wrong</h1>
        <p className="text-cream/75">Sorry about that! Our team has been told. Please try again, or message us on Messenger if it keeps happening.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn btn-gold">
            Try again
          </button>
          <Link href="/" className="btn btn-outline">
            Go to the home page
          </Link>
        </div>
        {digest ? <p className="text-xs text-cream/40">Error code: {digest}</p> : null}
      </div>
    </section>
  );
}
