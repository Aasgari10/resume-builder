// Contact: the phone, WhatsApp, Telegram and Instagram of site4site as brass plates, and the way to
// a written question (a support ticket).

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { Icon, REACH, unitByKey, type IconName } from "./units";
import "./pages.css";

const NOTE = { phone: "در ساعت‌های کاری جواب می‌دهیم.", whatsapp: "پیام یا تماس واتس‌اپی.", telegram: "پیام بدهید؛ زود جواب می‌گیرید.", instagram: "نمونه‌کارها و خبرهای تازه." };
const spaced = (v: string) => v.replace(/^(\d{4})(\d{3})(\d{4})$/, "$1 $2 $3");

/** The filled-in ways to reach us; none shows only the support box. */
const WAYS: { icon: IconName; title: string; value: string; note: string; href: string; out?: boolean }[] = REACH.map((r) => ({ icon: r.icon, title: r.label, value: spaced(r.value), note: NOTE[r.key], href: r.href, out: r.out }));

export function Contact() {
  const u = unitByKey("contact");
  useEffect(() => {
    document.title = "تماس با ما | site4site";
  }, []);
  return (
    <UnitPage current="contact">
      <PageHead plate={u.plate} title="تماس با ما" sub={WAYS.length ? "هر راهی که برایتان راحت‌تر است؛ ما همین‌جا هستیم." : "از پشتیبانی برایمان بنویسید؛ همین‌جا جواب می‌دهیم."} />

      {WAYS.length > 0 && (
      <div className="ct-ways">
        {WAYS.map((w) => (
          <a key={w.title} href={w.href} className="ct-way" {...(w.out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            <span className="pr-ring" aria-hidden="true">
              <Icon name={w.icon} />
            </span>
            <b>{w.title}</b>
            <span className="v ltr">{w.value}</span>
            <small>{w.note}</small>
          </a>
        ))}
      </div>
      )}

      <div className="tp-more ct-more">
        <div>
          <b>پیگیری سفارش یا مشکل فنی دارید؟</b>
          <p>از بخش پشتیبانی تیکت بفرستید؛ پاسخ ما در حسابتان می‌ماند و هر وقت خواستید دوباره می‌بینیدش.</p>
        </div>
        <Link to="/support" className="s4-btn main">
          ارسال تیکت
        </Link>
      </div>
    </UnitPage>
  );
}
