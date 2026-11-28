"use client";

import { useSyncExternalStore } from "react";
import { LANG_COOKIE, LANGS, isLang, tr, type Lang } from "@/lib/i18n";

/* The chosen language lives in a cookie (so it survives visits) and is read on the client.
   Pages are prerendered in English and switch right after loading. */
const EVENT = "ich-lang";

function read(): Lang {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${LANG_COOKIE}=([a-z]+)`));
    if (m && isLang(m[1])) return m[1];
  } catch {
    /* cookies blocked: stay in English */
  }
  return "en";
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function setLang(l: Lang) {
  try {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  } catch {
    /* ignore */
  }
  document.documentElement.lang = l === "en" ? "en" : l === "fil" ? "fil" : "ceb";
  window.dispatchEvent(new Event(EVENT));
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "en");
}

/** t("English text", { vars }) in the visitor's language. */
export function useT() {
  const lang = useLang();
  return (en: string, vars?: Record<string, string | number>) => tr(lang, en, vars);
}

/** Translates a piece of English text inside server components: <T>Order or Ask Us</T>. */
export function T({ children, vars }: { children: string; vars?: Record<string, string | number> }) {
  const t = useT();
  return <>{t(children, vars)}</>;
}

/** Hidden field so server actions answer in the same language. */
export function LangField() {
  const lang = useLang();
  return <input type="hidden" name="_lang" value={lang} />;
}

export function LangSwitch({ className = "", dark = true }: { className?: string; dark?: boolean }) {
  const lang = useLang();
  const t = useT();
  return (
    <div role="group" aria-label={t("Language")} className={`inline-flex items-center rounded-full p-0.5 text-[12px] font-semibold ${dark ? "bg-white/5 ring-1 ring-gold/30" : "bg-cream ring-1 ring-line"} ${className}`}>
      {LANGS.map((l) => {
        const on = l.id === lang;
        return (
          <button
            key={l.id}
            type="button"
            lang={l.id === "ceb" ? "ceb" : l.id}
            title={l.label}
            aria-pressed={on}
            onClick={() => setLang(l.id)}
            className={`rounded-full px-2.5 py-1 transition ${on ? "bg-gold text-espresso" : dark ? "text-cream/75 hover:text-gold-light" : "text-ink hover:text-berry"}`}
          >
            {l.short}
          </button>
        );
      })}
    </div>
  );
}
