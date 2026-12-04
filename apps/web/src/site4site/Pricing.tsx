// Pricing: three packages that build the same site and differ only in months of support (support covers
// changes and fixes); what every package includes; fast delivery as an extra; the guarantee
// (do not like the finished site before it goes live: the deposit comes back), the steps and common questions.

import { useEffect, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { DEPOSIT_PERCENT, INCLUDED, PACKAGES, RUSH, SUPPORT_COVERS, SUPPORT_COVERS_EN } from "../packages";
import { unitByKey, unitPlate } from "./units";
import { useLang, type T } from "./lang";
import "./pages.css";

const STEPS = (t: T, num: (n: number) => string) => [
  { t: t("Template and package", "قالب و بسته"), s: t("Try a template, order it and choose a package.", "قالب را امتحان کنید، سفارش دهید و بسته را انتخاب کنید.") },
  {
    t: t("Call and deposit", "تماس و بیعانه"),
    s: t(
      `We call you soon with the final price; with a ${num(DEPOSIT_PERCENT)}% deposit the order is confirmed.`,
      `در اسرع وقت تماس می‌گیریم و قیمت قطعی را می‌گوییم؛ با واریز ${num(DEPOSIT_PERCENT)}٪ بیعانه سفارش «تأیید شده» می‌شود.`,
    ),
  },
  { t: t("Building", "ساخت"), s: t("We build the site with your content; you follow the work in your dashboard.", "سایت را با محتوای شما می‌سازیم؛ پیشرفت کار را در داشبوردتان می‌بینید.") },
  { t: t("Review the finished site", "بررسی سایت آماده"), s: t("You see the whole site on a preview address before it goes live.", "سایت کامل را روی آدرس پیش‌نمایش می‌بینید، قبل از اینکه منتشر شود.") },
  {
    t: t("Approve and go live", "تأیید و انتشار"),
    s: t("Approve it: pay the rest and it goes live. Don't like it: your deposit comes back.", "تأیید کردید: باقی مبلغ را می‌پردازید و سایت منتشر می‌شود. نپسندیدید: بیعانه برمی‌گردد."),
  },
];

const FAQ = (t: T, num: (n: number) => string) => [
  {
    q: t("How do the packages differ?", "فرق بسته‌ها چیست؟"),
    a: t(
      `Only in months of support. The site we build, its features and the quality of the work are the same in all three. Support covers ${SUPPORT_COVERS_EN}, with no limit on the number of changes.`,
      `فقط در مدت پشتیبانی. سایتی که می‌سازیم، امکاناتش و کیفیت کار در هر سه بسته یکی است. پشتیبانی شامل ${SUPPORT_COVERS} است و در این مدت تعداد اصلاح‌ها محدود نیست.`,
    ),
  },
  {
    q: t("How is the exact price set?", "قیمت دقیق چطور مشخص می‌شود؟"),
    a: t(
      "Prices are starting prices and depend on the template and how much is customized. When we call, we ask what you need and give the final price before work starts.",
      "قیمت‌ها «از» هستند و به قالب و میزان شخصی‌سازی بستگی دارند. وقتی تماس می‌گیریم، نیازتان را می‌پرسیم و قیمت قطعی را پیش از شروع کار اعلام می‌کنیم.",
    ),
  },
  {
    q: t("How do I pay?", "پرداخت چطور است؟"),
    a: t(
      `Once we agree on the price, you pay ${num(DEPOSIT_PERCENT)}% of it as a deposit by card transfer; we give you the card number on the phone. You pay the rest after you have seen and approved the finished site.`,
      `بعد از تماس و توافق روی قیمت، ${num(DEPOSIT_PERCENT)}٪ آن را به‌عنوان بیعانه کارت‌به‌کارت واریز می‌کنید؛ شماره‌ی کارت را تلفنی می‌گوییم. باقی مبلغ را وقتی می‌پردازید که سایت آماده را دیدید و تأیید کردید.`,
    ),
  },
  {
    q: t("What if I don't like the site?", "اگر سایت را نپسندم چه؟"),
    a: t(
      "Before it goes live, you see the whole site on a preview address. If you don't like it, press “I don't like it” in your dashboard and we return the whole deposit. After you approve it and it goes live, instead of a refund you have your package's support, which includes changes.",
      "قبل از انتشار، سایت کامل را روی آدرس پیش‌نمایش می‌بینید. اگر نپسندید، از داشبوردتان «نپسندیدم» را می‌زنید و کل بیعانه را برمی‌گردانیم. بعد از تأیید و انتشار، به‌جای بازگشت وجه، پشتیبانی بسته‌تان را دارید که اصلاح‌ها را هم شامل می‌شود.",
    ),
  },
  {
    q: t("What is fast delivery?", "تحویل فوری یعنی چه؟"),
    a: t(
      `For ${num(RUSH.price)} million tomans more, on any package, work starts the same day and your site is ready sooner.`,
      `با ${num(RUSH.price)} میلیون تومان بیشتر، روی هر بسته‌ای، کار همان روز شروع می‌شود و سایت زودتر آماده است.`,
    ),
  },
];

export function Pricing() {
  const u = unitByKey("pricing");
  const { t, num } = useLang();
  const fa = num;
  useEffect(() => {
    document.title = `${t("Pricing", "تعرفه‌ها")} | site4site`;
  }, [t]);
  return (
    <UnitPage current="pricing">
      <PageHead plate={unitPlate(u, t, num)} title={t("Pricing", "تعرفه‌ها")} sub={t("The same site in all three packages; they differ only in months of support.", "سایت در هر سه بسته یکی است؛ فرقشان فقط مدت پشتیبانی است.")} />

      <div className="pr-cards">
        {PACKAGES.map((p) => (
          <section key={p.key} className={`pr-card ${p.best ? "best" : ""}`} aria-label={t(`${p.nameEn} package`, `بسته‌ی ${p.name}`)}>
            {p.best && <span className="pr-best">{t("Most customers pick this", "انتخاب بیشتر مشتری‌ها")}</span>}
            <span className="pr-lamp" aria-hidden="true" style={{ "--glow": p.glow } as CSSProperties} />
            <span className="pr-ring" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={p.d} />
              </svg>
            </span>
            <h2>{t(p.nameEn, p.name)}</h2>
            <small className="pr-kind">{t(p.kindEn, p.kind)}</small>
            <p className="pr-price">
              <span>{t("from", "از")}</span>
              <b>{fa(p.from)}</b>
              <span>{t("million tomans", "میلیون تومان")}</span>
            </p>
            <p className="pr-support">
              <b>{fa(p.supportMonths)}</b>
              <span>{t("months of support", "ماه پشتیبانی")}</span>
            </p>
            <p className="pr-note">{t("Changes, fixes and training, with no limit on their number", "اصلاح و تغییرات، رفع اشکال و آموزش، بدون محدودیت تعداد")}</p>
            <Link to="/templates" className="s4-btn main">
              {t("Choose a template", "انتخاب قالب")}
            </Link>
          </section>
        ))}
      </div>

      <h2 className="s4-h2">{t("In every package", "در همه‌ی بسته‌ها")}</h2>
      <ul className="pr-inc">
        {INCLUDED.map((i) => (
          <li key={i.t}>
            <b>{t(i.tEn, i.t)}</b>
            <span>{t(i.sEn, i.s)}</span>
          </li>
        ))}
      </ul>

      <div className="pr-extras">
        <div className="pr-rush">
          <b>
            {t(RUSH.en, RUSH.label)} <small>+ {t(`${fa(RUSH.price)} million tomans`, `${fa(RUSH.price)} میلیون تومان`)}</small>
          </b>
          <span>
            {t("On any package: ", "روی هر بسته: ")}
            {t(RUSH.noteEn, RUSH.note)}
          </span>
        </div>
        <div className="pr-guard">
          <b>{t("Don't like the finished site? Your deposit comes back.", "سایت آماده را نپسندیدید؟ بیعانه برمی‌گردد.")}</b>
          <span>
            {t("You see the whole site before it goes live, and the decision is yours. ", "قبل از انتشار، سایت کامل را می‌بینید و تصمیم با شماست. ")}
            <Link to="/terms">{t("Terms and refunds", "قوانین و بازگشت وجه")}</Link>
          </span>
        </div>
      </div>

      <h2 className="s4-h2">{t("From order to launch", "از سفارش تا انتشار")}</h2>
      <ol className="pr-steps">
        {STEPS(t, num).map((s, i) => (
          <li key={s.t}>
            <span className="n" aria-hidden="true">
              {fa(i + 1)}
            </span>
            <b>{s.t}</b>
            <span className="d">{s.s}</span>
          </li>
        ))}
      </ol>

      <h2 className="s4-h2">{t("Common questions", "سؤال‌های رایج")}</h2>
      <div className="pr-faq">
        {FAQ(t, num).map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <div className="ab-cta">
        <Link to="/templates" className="s4-btn main">
          {t("See templates", "دیدن قالب‌ها")}
        </Link>
        <Link to="/" className="s4-btn ghost">
          {t("Back to the building", "بازگشت به ساختمان")}
        </Link>
      </div>
    </UnitPage>
  );
}
