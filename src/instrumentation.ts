import type { Instrumentation } from "next";

/**
 * Error alerts: when a page or form fails on the server, staff get one alert
 * (through the channels set up in lib/notify.ts) with the page and error code.
 * The same error is reported at most once every 30 minutes, so a broken page can't flood the inbox.
 */
const seen = new Map<string, number>();
const QUIET = 30 * 60_000;

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const message = err instanceof Error ? err.message : String(err);
  const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest?: string }).digest) : "";
  const key = `${request.path.split("?")[0]}|${digest || message.slice(0, 80)}`;
  const now = Date.now();
  if ((seen.get(key) ?? 0) > now - QUIET) return;
  seen.set(key, now);
  if (seen.size > 500) seen.clear();
  try {
    const { deliverStaff } = await import("./lib/notify");
    await deliverStaff(
      "Website error",
      [`Page: ${request.method} ${request.path.split("?")[0]}`, `Where: ${context.routerKind} router · ${context.routeType} ${context.routePath}`, `Error: ${message.slice(0, 300)}`, digest ? `Code: ${digest}` : "", "Guests saw the “Oops, something went wrong” page. Ask your web developer to check the logs."].filter(Boolean).join("\n"),
      { kind: "error" },
    );
  } catch (e) {
    console.error("[instrumentation] could not send error alert", e);
  }
};
