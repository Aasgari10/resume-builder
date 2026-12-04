// Contact: the phone, WhatsApp, Telegram and Instagram of site4site as brass plates, and the way to
// a written question (a support ticket).

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { Icon, REACH, unitByKey, unitPlate, type IconName } from "./units";
import { useLang } from "./lang";
import "./pages.css";

const NOTE = {
  phone: ["We answer during working hours.", "در ساعت‌های کاری جواب می‌دهیم."],
  whatsapp: ["Message or call on WhatsApp.", "پیام یا تماس واتس‌اپی."],
  telegram: ["Send a message; we answer quickly.", "پیام بدهید؛ زود جواب می‌گیرید."],
  instagram: ["Our work and news.", "نمونه‌کارها و خبرهای تازه."],
} as const;
const spaced = (v: string) => v.replace(/^(\d{4})(\d{3})(\d{4})$/, "$1 $2 $3");

/** The filled-in ways to reach us; none shows only the support box. */
const WAYS: { icon: IconName; title: [string, string]; value: string; note: readonly [string, string]; href: string; out?: boolean }[] = REACH.map((r) => ({ icon: r.icon, title: [r.en, r.label], value: spaced(r.value), note: NOTE[r.key], href: r.href, out: r.out }));

export function Contact() {
  const u = unitByKey("contact");
  const { t, num } = useLang();
  useEffect(() => {
    document.title = `${t("Contact", "تماس با ما")} | site4site`;
  }, [t]);
  return (
    <UnitPage current="contact">
      <PageHead
        plate={unitPlate(u, t, num)}
        title={t("Contact", "تماس با ما")}
        sub={WAYS.length ? t("Whichever way suits you; we're right here.", "هر راهی که برایتان راحت‌تر است؛ ما همین‌جا هستیم.") : t("Write to us from support; we answer right there.", "از پشتیبانی برایمان بنویسید؛ همین‌جا جواب می‌دهیم.")}
      />

      {WAYS.length > 0 && (
      <div className="ct-ways">
        {WAYS.map((w) => (
          <a key={w.href} href={w.href} className="ct-way" {...(w.out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            <span className="pr-ring" aria-hidden="true">
              <Icon name={w.icon} />
            </span>
            <b>{t(...w.title)}</b>
            <span className="v ltr">{w.value}</span>
            <small>{t(...w.note)}</small>
          </a>
        ))}
      </div>
      )}

      <div className="tp-more ct-more">
        <div>
          <b>{t("Following up an order, or a technical problem?", "پیگیری سفارش یا مشکل فنی دارید؟")}</b>
          <p>{t("Send a ticket from support; our answer stays in your account and you can read it again any time.", "از بخش پشتیبانی تیکت بفرستید؛ پاسخ ما در حسابتان می‌ماند و هر وقت خواستید دوباره می‌بینیدش.")}</p>
        </div>
        <Link to="/support" className="s4-btn main">
          {t("Send a ticket", "ارسال تیکت")}
        </Link>
      </div>
    </UnitPage>
  );
}
