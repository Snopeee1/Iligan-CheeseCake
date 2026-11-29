/** Light loading state between pages: a small gold ring on the page background. */
export function RouteLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="grid justify-items-center gap-4">
        <span className="loader-dot" />
        <span className="font-serif text-lg text-muted italic">{label}</span>
      </div>
    </div>
  );
}
