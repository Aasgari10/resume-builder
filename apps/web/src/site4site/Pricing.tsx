// Pricing: three packages by how much is built, fast delivery as an extra on any of them, the guarantee
// (do not like the finished site before it goes live: the deposit comes back), the steps and common questions.

import { useEffect, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { DEPOSIT_PERCENT, PACKAGES, RUSH } from "../packages";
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
    a: "در اینکه چه چیزی ساخته می‌شود: پایه برای معرفی کسب‌وکار است، حرفه‌ای فروشگاه یا نوبت‌دهی آنلاین را هم فعال می‌کند و ویژه شخصی‌سازی بیشتر، سئوی اولیه و آموزش دارد. تعداد اصلاح‌ها و مدت پشتیبانی هم با بسته بیشتر می‌شود.",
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
    a: "قبل از انتشار، سایت کامل را روی آدرس پیش‌نمایش می‌بینید. اگر نپسندید، از داشبوردتان «نپسندیدم» را می‌زنید و کل بیعانه را برمی‌گردانیم. بعد از تأیید و انتشار، به‌جای بازگشت وجه، اصلاح‌ها و پشتیبانی بسته‌تان را دارید.",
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
      <PageHead plate={u.plate} title="تعرفه‌ها" sub="سه بسته، بسته به اینکه سایتتان چه کارهایی باید بکند." />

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
            <ul className="pr-items">
              {p.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
              <li>{fa(p.revisions)} بار اصلاح رایگان</li>
              <li>{fa(p.supportMonths)} ماه پشتیبانی</li>
            </ul>
            <Link to="/templates" className="s4-btn main">
              انتخاب قالب
            </Link>
          </section>
        ))}
      </div>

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
