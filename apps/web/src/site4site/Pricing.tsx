// Pricing: three packages that build the same site and differ only in how soon work on the project
// starts; what every package includes; how the final price is set; the steps; common questions.

import { useEffect, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { DEPOSIT, PACKAGES } from "../packages";
import { unitByKey } from "./units";
import "./pages.css";

const fa = (n: number) => n.toLocaleString("fa-IR");

/** What every package includes. */
const INCLUDED = [
  { t: "هر قالبی که بخواهید", s: "همه‌ی قالب‌ها با پنل مدیریت فارسی" },
  { t: "شخصی‌سازی", s: "رنگ، متن، عکس و اطلاعات کسب‌وکار شما" },
  { t: "یک ماه پشتیبانی", s: "بعد از تحویل، کنارتان هستیم" },
  { t: `${fa(DEPOSIT)} میلیون بیعانه`, s: "باقی مبلغ هنگام تحویل سایت" },
];

const STEPS = [
  { t: "قالب را انتخاب کنید", s: "هر قالب را با پنل مدیریتش امتحان کنید." },
  { t: "سفارش و بسته", s: "سفارش را ثبت کنید و بسته‌ی دلخواه را انتخاب کنید." },
  { t: "تماس و تأیید", s: `در اسرع وقت تماس می‌گیریم و قیمت قطعی را می‌گوییم؛ با واریز ${fa(DEPOSIT)} میلیون بیعانه سفارش «تأیید شده» می‌شود و ساخت در زمان بسته‌تان شروع می‌شود.` },
  { t: "تحویل", s: "سایت را تحویل می‌گیرید، باقی مبلغ را می‌پردازید و یک ماه پشتیبانی دارید." },
];

const FAQ = [
  {
    q: "فرق بسته‌ها فقط در زمان است؟",
    a: "بله. سفارش همه همان لحظه به دست ما می‌رسد و سایتی که می‌سازیم و کیفیت کار در هر سه بسته یکی است؛ فرقشان فقط این است که کار روی پروژه‌ی شما چقدر زود شروع می‌شود.",
  },
  {
    q: "قیمت دقیق چطور مشخص می‌شود؟",
    a: "قیمت هر بسته یک بازه است و به قالب و میزان شخصی‌سازی بستگی دارد. وقتی تماس می‌گیریم، نیازتان را می‌پرسیم و قیمت قطعی را پیش از شروع کار اعلام می‌کنیم.",
  },
  {
    q: "پرداخت چطور است؟",
    a: `بعد از تماس ما و توافق روی قیمت، ${fa(DEPOSIT)} میلیون تومان بیعانه را کارت‌به‌کارت واریز می‌کنید؛ شماره‌ی کارت را تلفنی می‌گوییم. سفارش تا آن موقع «تأیید اولیه» است و بعد از واریز «تأیید شده» می‌شود. باقی مبلغ هنگام تحویل سایت پرداخت می‌شود.`,
  },
  {
    q: "پشتیبانی شامل چه می‌شود؟",
    a: "تا یک ماه بعد از تحویل به سؤال‌هایتان جواب می‌دهیم، اشکال‌ها را برطرف می‌کنیم و کار با پنل مدیریت را یادتان می‌دهیم.",
  },
];

export function Pricing() {
  const u = unitByKey("pricing");
  useEffect(() => {
    document.title = "تعرفه‌ها | site4site";
  }, []);
  return (
    <UnitPage current="pricing">
      <PageHead plate={u.plate} title="تعرفه‌ها" sub="فرق بسته‌ها فقط این است که کار چقدر زود شروع می‌شود." />

      <div className="pr-cards">
        {PACKAGES.map((p) => (
          <section key={p.key} className="pr-card" aria-label={`بسته‌ی ${p.kind}`}>
            <span className="pr-lamp" aria-hidden="true" style={{ "--glow": p.glow } as CSSProperties} />
            <span className="pr-ring" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={p.d} />
              </svg>
            </span>
            <h2>{p.name}</h2>
            <small className="pr-kind">{p.kind}</small>
            <p className="pr-price">
              <b>
                {fa(p.from)} تا {fa(p.to)}
              </b>
              <span>میلیون تومان</span>
            </p>
            <p className="pr-when">
              شروع کار: <b>{p.when}</b>
            </p>
            <p className="pr-note">{p.note}</p>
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

      <h2 className="s4-h2">از سفارش تا تحویل</h2>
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
