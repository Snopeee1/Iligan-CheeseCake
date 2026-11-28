"use client";

/** Last-resort page if the whole site layout fails. It can't use the site's styles, so it is styled inline. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#24160f", color: "#f7efdf", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <title>Something went wrong · Iligan Cheesecake House</title>
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 500, fontSize: 34 }}>Oops, something went wrong</h1>
          <p style={{ opacity: 0.8, lineHeight: 1.6 }}>Sorry about that! Our team has been told. Please try again in a moment, or message us on Messenger.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 16, background: "#d9b25f", color: "#24160f", border: 0, borderRadius: 999, padding: "14px 28px", fontWeight: 700, fontSize: 16, cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
