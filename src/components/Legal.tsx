import Link from "next/link";

/** Shared layout for the Privacy Policy and Terms pages: a contents list and readable sections. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: React.ReactNode; sections: { id: string; title: string; body: React.ReactNode }[] }) {
  return (
    <section className="sec">
      <div className="wrap grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="h-max lg:sticky lg:top-28">
          <p className="mb-3 text-xs font-semibold tracking-[2px] text-gold-deep uppercase">On this page</p>
          <ol className="grid gap-1.5 text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-muted hover:text-berry">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="panel grid gap-8 !p-6 md:!p-10">
          <header className="grid gap-2">
            <h1 className="h2">{title}</h1>
            <p className="text-sm text-muted">Last updated {updated}</p>
            <div className="text-[16px] leading-7">{intro}</div>
          </header>
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="grid scroll-mt-28 gap-3 text-[16px] leading-7 [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
              <h2 className="font-serif text-2xl font-semibold">
                {i + 1}. {s.title}
              </h2>
              {s.body}
            </section>
          ))}
          <p className="border-t border-line pt-6 text-sm text-muted">
            Questions? Email <a href="mailto:iligancheesecakehouse@gmail.com" className="font-semibold text-berry">iligancheesecakehouse@gmail.com</a> or <Link href="/contact" className="font-semibold text-berry">contact us</Link>.
          </p>
        </article>
      </div>
    </section>
  );
}

/** Marks a detail the owner still has to confirm, so it is never presented as fact. */
export function Tbd({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-gold/20 px-1.5 py-0.5 text-[0.92em] font-semibold text-gold-deep">To be confirmed: {children}</span>;
}
