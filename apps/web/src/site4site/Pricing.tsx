// Pricing: three packages that build the same site and differ only in months of support (support covers
// changes and fixes); what every package includes; fast delivery as an extra; the guarantee
// (do not like the finished site before it goes live: the deposit comes back), the steps and common questions.

import { useEffect, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { DEPOSIT_PERCENT, INCLUDED, PACKAGES, RUSH, SUPPORT_COVERS } from "../packages";
import { unitByKey } from "./units";
import "./pages.css";

const fa = (n: number) => n.toLocaleString("fa-IR");

const STEPS = [
  { t: "قالب و بسته", s: "قالب را امتحان کنید، سفارش دهید و بسته را انتخاب کنید." },
  { t: "تماس و بیعانه", s: `در اسرع وقت تماس می‌گیریم و قیمت قطعی را می‌گوییم؛ با واریز ${fa(DEPOSIT_PERCENT)}٪ بیعانه سفارش «تأیید شده» می‌شود.` },
  { t: "ساخت", s: "سایت را با محتوای شما می‌سازیم؛ پیشرفت کار را در داشبوردتان می‌بینید." },
  { t: "بررسی سایت آماده", s: "سایت کامل را روی آدرس پیش‌نمایش می‌بینید، قبل از اینکه منتشر شود." },
  { t: "تأیید و انتشار", s: "تأیید کردید: باقی مبلغ را می‌پردازید و سایت منتشر می‌شود. نپسندیدید: بیعانه برمی‌گردد." },
];

const FAQ = [
  {
    q: "فرق بسته‌ها چیست؟",
    a: `فقط در مدت پشتیبانی. سایتی که می‌سازیم، امکاناتش و کیفیت کار در هر سه بسته یکی است. پشتیبانی شامل ${SUPPORT_COVERS} است و در این مدت تعداد اصلاح‌ها محدود نیست.`,
  },
  {
    q: "قیمت دقیق چطور مشخص می‌شود؟",
    a: "قیمت‌ها «از» هستند و به قالب و میزان شخصی‌سازی بستگی دارند. وقتی تماس می‌گیریم، نیازتان را می‌پرسیم و قیمت قطعی را پیش از شروع کار اعلام می‌کنیم.",
  },
  {
    q: "پرداخت چطور است؟",
    a: `بعد از تماس و توافق روی قیمت، ${fa(DEPOSIT_PERCENT)}٪ آن را به‌عنوان بیعانه کارت‌به‌کارت واریز می‌کنید؛ شماره‌ی کارت را تلفنی می‌گوییم. باقی مبلغ را وقتی می‌پردازید که سایت آماده را دیدید و تأیید کردید.`,
  },
  {
    q: "اگر سایت را نپسندم چه؟",
    a: "قبل از انتشار، سایت کامل را روی آدرس پیش‌نمایش می‌بینید. اگر نپسندید، از داشبوردتان «نپسندیدم» را می‌زنید و کل بیعانه را برمی‌گردانیم. بعد از تأیید و انتشار، به‌جای بازگشت وجه، پشتیبانی بسته‌تان را دارید که اصلاح‌ها را هم شامل می‌شود.",
  },
  {
    q: "تحویل فوری یعنی چه؟",
    a: `با ${fa(RUSH.price)} میلیون تومان بیشتر، روی هر بسته‌ای، کار همان روز شروع می‌شود و سایت زودتر آماده است.`,
  },
];

export function Pricing() {
  const u = unitByKey("pricing");
  useEffect(() => {
    document.title = "تعرفه‌ها | site4site";
  }, []);
  return (
    <UnitPage current="pricing">
      <PageHead plate={u.plate} title="تعرفه‌ها" sub="سایت در هر سه بسته یکی است؛ فرقشان فقط مدت پشتیبانی است." />

      <div className="pr-cards">
        {PACKAGES.map((p) => (
          <section key={p.key} className={`pr-card ${p.best ? "best" : ""}`} aria-label={`بسته‌ی ${p.name}`}>
            {p.best && <span className="pr-best">انتخاب بیشتر مشتری‌ها</span>}
            <span className="pr-lamp" aria-hidden="true" style={{ "--glow": p.glow } as CSSProperties} />
            <span className="pr-ring" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={p.d} />
              </svg>
            </span>
            <h2>{p.name}</h2>
            <small className="pr-kind">{p.kind}</small>
            <p className="pr-price">
              <span>از</span>
              <b>{fa(p.from)}</b>
              <span>میلیون تومان</span>
            </p>
            <p className="pr-support">
              <b>{fa(p.supportMonths)}</b>
              <span>ماه پشتیبانی</span>
            </p>
            <p className="pr-note">اصلاح و تغییرات، رفع اشکال و آموزش، بدون محدودیت تعداد</p>
            <Link to="/templates" className="s4-btn main">
              انتخاب قالب
            </Link>
          </section>
        ))}
      </div>

      <h2 className="s4-h2">در همه‌ی بسته‌ها</h2>
      <ul className="pr-inc">
        {INCLUDED.map((i) => (
          <li key={i.t}>
            <b>{i.t}</b>
            <span>{i.s}</span>
          </li>
        ))}
      </ul>

      <div className="pr-extras">
        <div className="pr-rush">
          <b>
            {RUSH.label} <small>+ {fa(RUSH.price)} میلیون تومان</small>
          </b>
          <span>روی هر بسته: {RUSH.note}</span>
        </div>
        <div className="pr-guard">
          <b>سایت آماده را نپسندیدید؟ بیعانه برمی‌گردد.</b>
          <span>
            قبل از انتشار، سایت کامل را می‌بینید و تصمیم با شماست. <Link to="/terms">قوانین و بازگشت وجه</Link>
          </span>
        </div>
      </div>

      <h2 className="s4-h2">از سفارش تا انتشار</h2>
      <ol className="pr-steps">
        {STEPS.map((s, i) => (
          <li key={s.t}>
            <span className="n" aria-hidden="true">
              {fa(i + 1)}
            </span>
            <b>{s.t}</b>
            <span className="d">{s.s}</span>
          </li>
        ))}
      </ol>

      <h2 className="s4-h2">سؤال‌های رایج</h2>
      <div className="pr-faq">
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <div className="ab-cta">
        <Link to="/templates" className="s4-btn main">
          دیدن قالب‌ها
        </Link>
        <Link to="/" className="s4-btn ghost">
          بازگشت به ساختمان
        </Link>
      </div>
    </UnitPage>
  );
}
