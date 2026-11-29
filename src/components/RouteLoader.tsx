import { Slice3D } from "./Opening";

/** Loading state between pages: a small spinning 3D cheesecake slice. */
export function RouteLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="grid justify-items-center gap-2">
        <Slice3D className="route-slice" />
        <span className="font-serif text-lg text-muted italic">{label}</span>
      </div>
    </div>
  );
}
