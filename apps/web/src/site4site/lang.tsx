// The language of the site4site pages: English by default, Persian at the press of a button. The choice
// is kept in this browser. Texts are written in place as pairs: t("Templates", "قالب‌ها").
// Pages that must stay Persian (the admin panel) wrap themselves in <LangLock lang="fa">.

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type Lang = "en" | "fa";

const KEY = "s4-lang";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    return localStorage.getItem(KEY) === "fa" ? "fa" : "en";
  } catch {
    return "en";
  }
}

let current: Lang = read();

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  listeners.forEach((l) => l());
}

const Lock = createContext<Lang | null>(null);

/** Keeps everything inside in one language, whatever the visitor chose. */
export function LangLock({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <Lock.Provider value={lang}>{children}</Lock.Provider>;
}

export type T = (en: string, fa: string) => string;

export type LangTools = {
  lang: Lang;
  fa: boolean;
  dir: "ltr" | "rtl";
  /** The text in the current language. */
  t: T;
  /** A number in the current language's digits. */
  num: (n: number) => string;
  /** A date (and time when asked) in the current language's calendar. */
  date: (iso: string | Date, time?: boolean) => string;
};

export function tools(lang: Lang): LangTools {
  const fa = lang === "fa";
  const locale = fa ? "fa-IR" : "en-US";
  return {
    lang,
    fa,
    dir: fa ? "rtl" : "ltr",
    t: (en, p) => (fa ? p : en),
    num: (n) => n.toLocaleString(locale),
    date: (iso, time) =>
      new Intl.DateTimeFormat(locale, time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }).format(typeof iso === "string" ? new Date(iso) : iso),
  };
}

export function useLang(): LangTools {
  const chosen = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => "en" as Lang,
  );
  const locked = useContext(Lock);
  return tools(locked ?? chosen);
}

/**
 * Sets the page's language and direction while a site4site page is shown; the rest of the app (the
 * editor, the template panels) is Persian, so leaving puts Persian back.
 */
export function usePageLang() {
  const { lang, dir } = useLang();
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dir;
    return () => {
      html.lang = "fa";
      html.dir = "rtl";
    };
  }, [lang, dir]);
}

/** The small button that switches between English and Persian. */
export function LangButton({ className = "s4-lang" }: { className?: string }) {
  const { fa } = useLang();
  return (
    <button type="button" className={className} onClick={() => setLang(fa ? "en" : "fa")} lang={fa ? "en" : "fa"} aria-label={fa ? "Switch to English" : "تغییر زبان به فارسی"}>
      {fa ? "EN" : "فا"}
    </button>
  );
}
