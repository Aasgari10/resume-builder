// The frame every inner page of the building shares: the top menu (unit icons; a drawer on phones),
// the bulb-and-plate header, and the sidewalk with the footer under the page.

import { useEffect, useState, type ReactNode } from "react";
import { Badge, noteTotal, useNotes } from "../notify";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../auth";
import phoneArt from "./art/building-phone.svg?raw";
import { Icon, REACH, TRUST_BADGES, UNITS, unitName, type UnitKey } from "./units";
import { LangButton, useLang, usePageLang } from "./lang";

import "./site4site.css";

function Logo() {
  const { t } = useLang();
  return (
    <Link to="/" className="s4-logo" aria-label={t("site4site, home", "site4site، صفحه‌ی اصلی")} dir="ltr">
      site<b>4</b>site
    </Link>
  );
}

/** Where the account button leads: the login page, or the customer's own dashboard once signed in. */
function AccountLink({ className }: { className: string }) {
  const { user } = useAuth();
  const { t, num } = useLang();
  const n = noteTotal(useNotes());
  return user ? (
    <Link to="/account" className={className}>
      <Icon name="dashboard" />
      {t("Dashboard", "داشبورد")}
      <Badge n={n} label={t(`${num(n)} new`, `${num(n)} خبر تازه`)} />
    </Link>
  ) : (
    <Link to="/login" className={className}>
      <Icon name="login" />
      {t("Sign in", "ورود / ثبت‌نام")}
    </Link>
  );
}

function TopBar({ current }: { current?: UnitKey }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const { t } = useLang();
  const here = UNITS.find((u) => u.key === current);
  // Keeps the badge numbers fresh on every page of the site.
  const notes = useNotes(true);
  const unitBadge = (key: UnitKey) => (key === "support" ? notes?.tickets ?? 0 : 0);

  return (
    <>
      <header className="s4-bar">
        <Logo />
        <nav className="s4-nav" aria-label={t("Units of the building", "واحدهای ساختمان")}>
          {UNITS.map((u) => (
            <NavLink key={u.key} to={u.path} className={({ isActive }) => (isActive || u.key === current ? "on" : "")}>
              <svg className="s4-icon" viewBox="-12 -12 24 24" aria-hidden="true">
                <path d={u.icon} />
              </svg>
              <span>{unitName(u, t)}</span>
              <Badge n={unitBadge(u.key)} label={t("New answer to a ticket", "پاسخ تازه به تیکت")} />
            </NavLink>
          ))}
        </nav>
        <AccountLink className="s4-login" />
        <LangButton />
        {here && (
          <span className="s4-here" aria-hidden="true">
            <svg className="s4-icon" viewBox="-12 -12 24 24">
              <path d={here.icon} />
            </svg>
            {unitName(here, t)}
          </span>
        )}
        <button type="button" className="s4-menu-btn" onClick={() => setOpen(true)} aria-label={noteTotal(notes) ? t("Menu, you have news", "منو، خبر تازه دارید") : t("Menu", "منو")} aria-expanded={open}>
          <Icon name="menu" />
          {noteTotal(notes) > 0 && <i className="nt-dot" aria-hidden="true" />}
        </button>
      </header>
      {/* outside the header: its backdrop blur would pin the drawer inside the bar */}
      {open && (
        <>
          <div className="s4-shade" onClick={() => setOpen(false)} />
          <div className="s4-drawer" role="dialog" aria-modal="true" aria-label={t("Menu", "منو")}>
            <div className="s4-drawer-top">
              <Logo />
              <button type="button" className="s4-menu-btn" onClick={() => setOpen(false)} aria-label={t("Close menu", "بستن منو")}>
                <Icon name="close" />
              </button>
            </div>
            {UNITS.map((u) => (
              <NavLink key={u.key} to={u.path} className={({ isActive }) => (isActive || u.key === current ? "on" : "")}>
                <svg className="s4-icon" viewBox="-12 -12 24 24" aria-hidden="true">
                  <path d={u.icon} />
                </svg>
                {unitName(u, t)}
                <Badge n={unitBadge(u.key)} label={t("New answer to a ticket", "پاسخ تازه به تیکت")} />
              </NavLink>
            ))}
            <AccountLink className="s4-drawer-login" />
            <LangButton className="s4-lang wide" />
            <Link to="/" className="s4-drawer-home">
              {t("Back to the building", "بازگشت به ساختمان")}
            </Link>
          </div>
        </>
      )}
    </>
  );
}

/** A crop of the phone building drawing (the programmer or the neon sign) for page headers. */
function Crop({ viewBox, className }: { viewBox: string; className: string }) {
  const svg = phoneArt
    .replace(/<svg [^>]*>/, `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`)
    .replace(/<rect[^>]*fill="url\(#sky\)"\/>/, "")
    .replace(/<circle[^>]*fill="url\(#moonGlow\)"\/>/, "")
    .replace(/<g fill="#FFF1DC">[\s\S]*?<\/g>/, "");
  return <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** The hanging bulb, the brass plate and the title; on wide screens the programmer and the neon stand beside it. */
export function PageHead({ plate, title, sub, sides = true }: { plate: string; title: string; sub?: string; sides?: boolean }) {
  return (
    <div className="s4-head">
      {sides && (
        <>
          <Crop viewBox="28 84 196 148" className="s4-head-prog" />
          <Crop viewBox="228 58 140 172" className="s4-head-neon" />
        </>
      )}
      <div className="s4-bulb" aria-hidden="true">
        <i />
      </div>
      <p className="s4-plate">{plate}</p>
      <h1>{title}</h1>
      {sub && <p className="s4-sub">{sub}</p>}
    </div>
  );
}

export function Footer() {
  const { t } = useLang();
  const reach = REACH;
  const ext = (out?: boolean) => (out ? { target: "_blank", rel: "noopener noreferrer" } : {});
  // Four columns of four rows each, so they end on the same line.
  const columns: { title: string; links: { to: string; label: string }[] }[] = [
    { title: t("Building", "ساختمان"), links: UNITS.slice(0, 4).map((u) => ({ to: u.path, label: unitName(u, t) })) },
    {
      title: t("Help", "کمک"),
      links: [
        ...UNITS.slice(4).map((u) => ({ to: u.path, label: unitName(u, t) })),
        { to: "/account", label: t("Dashboard", "داشبورد") },
        { to: "/terms", label: t("Terms and refunds", "قوانین و بازگشت وجه") },
      ],
    },
    // The ways to reach us are the icons under the logo; this column leads to the kinds of sites instead.
    {
      title: t("Sites for", "سایت برای"),
      links: [
        { to: "/templates?cat=shop", label: t("Online shops", "فروشگاه آنلاین") },
        { to: "/templates?cat=booking", label: t("Booking and appointments", "رزرو و نوبت‌دهی") },
        { to: "/templates?cat=personal", label: t("Resumes and portfolios", "رزومه و نمونه‌کار") },
        { to: "/templates", label: t("All templates", "همه‌ی قالب‌ها") },
      ],
    },
  ];
  return (
    <>
      <div className="s4-street" aria-hidden="true" />
      <footer className="s4-foot">
        <div className="s4-foot-wrap">
          <div className="s4-foot-call">
            <div>
              <b>{t("A unit in this building could be yours", "یک واحد این ساختمان می‌تواند مال شما باشد")}</b>
              <p>{t("Pick a template, try its panel and order it; we do the rest.", "قالب را انتخاب کنید، پنلش را امتحان کنید و سفارش بدهید؛ بقیه‌اش با ما.")}</p>
            </div>
            <Link to="/templates" className="s4-btn main">
              {t("See templates", "دیدن قالب‌ها")}
            </Link>
          </div>

          <div className="s4-foot-in">
            <div className="s4-foot-col s4-foot-brand">
              <Logo />
              <p>{t("Ready-made websites with a management panel, for businesses small and large.", "سایت آماده با پنل مدیریت، برای کسب‌وکارهای کوچک و بزرگ.")}</p>
              {reach.length > 0 && (
              <div className="s4-soc">
                {reach.map((r) => (
                  <a key={r.icon} href={r.href} aria-label={t(r.en, r.label)} title={t(r.en, r.label)} {...ext(r.out)}>
                    <Icon name={r.icon} />
                  </a>
                ))}
              </div>
              )}
            </div>
            {columns.map((c) => (
              <div key={c.title} className="s4-foot-col">
                <b>{c.title}</b>
                {c.links.map((l) => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>

          <div className="s4-copy">
            <span>{t("© 2026 site4site · All rights reserved", "© ۱۴۰۵ site4site · همه‌ی حقوق محفوظ است")}</span>
            {TRUST_BADGES.length > 0 && (
              <div className="s4-trust" aria-label={t("Trust badges", "نمادهای اعتماد")}>
                {TRUST_BADGES.map((t) => (
                  <a key={t.href} href={t.href} target="_blank" rel="noopener noreferrer" title={t.label}>
                    <img src={t.img} alt={t.label} referrerPolicy="origin" />
                  </a>
                ))}
              </div>
            )}
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              {t("Back to top ↑", "بالای ساختمان ↑")}
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

/** An inner page of the building: menu, the page itself, sidewalk and footer. */
export function UnitPage({ current, children }: { current?: UnitKey; children: ReactNode }) {
  const { dir, lang } = useLang();
  usePageLang();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [current]);
  return (
    <div className="s4" dir={dir} lang={lang}>
      <TopBar current={current} />
      <main className="s4-room">{children}</main>
      <Footer />
    </div>
  );
}
