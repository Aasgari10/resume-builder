// Terms and refunds: how ordering, paying, the preview and the deposit refund work. Linked from the footer,
// the pricing page and the order form; e-Namad also asks for such a page.

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHead, UnitPage } from "./Shell";
import { DEPOSIT_PERCENT, PACKAGES, RUSH, SUPPORT_COVERS, SUPPORT_COVERS_EN } from "../packages";
import { useLang, type T } from "./lang";
import "./pages.css";

const SECTIONS = (t: T, num: (n: number) => string): { t: string; items: string[] }[] => [
  {
    t: t("Orders and prices", "سفارش و قیمت"),
    items: [
      t(
        "You order from a template's page. Once placed, the order is “first confirmation” and we call you as soon as we can.",
        "سفارش از صفحه‌ی هر قالب ثبت می‌شود. بعد از ثبت، سفارش «تأیید اولیه» است و در اسرع وقت با شما تماس می‌گیریم.",
      ),
      t(
        `Package prices are starting prices (${PACKAGES.map((p) => `${p.nameEn} from ${num(p.from)} million`).join(", ")} tomans). The final price is given on the phone before work starts and does not change afterwards, unless you ask for new work.`,
        `قیمت بسته‌ها «از» است (${PACKAGES.map((p) => `${p.name} از ${num(p.from)} میلیون`).join("، ")} تومان). قیمت قطعی در تماس تلفنی و پیش از شروع کار اعلام می‌شود و بعد از آن تغییر نمی‌کند، مگر کار تازه‌ای بخواهید.`,
      ),
      t(
        `“${RUSH.en}” can be added to any package for ${num(RUSH.price)} million tomans more.`,
        `«${RUSH.label}» با ${num(RUSH.price)} میلیون تومان بیشتر، روی هر بسته‌ای قابل انتخاب است.`,
      ),
    ],
  },
  {
    t: t("Payment", "پرداخت"),
    items: [
      t(
        `Once we agree on the price, ${num(DEPOSIT_PERCENT)}% of it is paid as a deposit by card transfer. The card number is only ever given by us, on the phone.`,
        `بعد از توافق روی قیمت، ${num(DEPOSIT_PERCENT)}٪ آن به‌عنوان بیعانه کارت‌به‌کارت پرداخت می‌شود. شماره‌ی کارت فقط تلفنی و از طرف ما اعلام می‌شود.`,
      ),
      t("When the deposit arrives, the order is “confirmed” and building starts.", "با دریافت بیعانه سفارش «تأیید شده» می‌شود و ساخت شروع می‌شود."),
      t("You pay the rest once you have seen and approved the finished site.", "باقی مبلغ را وقتی می‌پردازید که سایت آماده را دیده و تأیید کرده‌اید."),
    ],
  },
  {
    t: t("Reviewing the finished site, and the deposit refund", "بررسی سایت آماده و بازگشت بیعانه"),
    items: [
      t(
        "When the site is ready, you see it on a preview address before it goes live. The order's status in your dashboard becomes “ready for review”.",
        "وقتی سایت آماده شد، آن را روی یک آدرس پیش‌نمایش و قبل از انتشار می‌بینید. وضعیت سفارش در داشبوردتان «آماده‌ی بررسی» می‌شود.",
      ),
      t("If you don't like the site, press “I don't like it” in your dashboard and we return the whole deposit, with nothing taken off.", "اگر سایت را نپسندید، در داشبورد «نپسندیدم» را می‌زنید و کل بیعانه را برمی‌گردانیم؛ بدون کسر هزینه."),
      t("The deposit goes back to the card you paid from within 3 working days.", "بیعانه حداکثر ظرف ۳ روز کاری به همان کارتی که از آن واریز کرده‌اید برگردانده می‌شود."),
      t("If you change your mind before building starts, the whole deposit comes back.", "اگر پیش از شروع ساخت از سفارش منصرف شوید، کل بیعانه برمی‌گردد."),
      t(
        "After you approve the site and it goes live, there is no refund; instead you have your package's support, which includes changes.",
        "بعد از تأیید سایت و انتشار آن، بازگشت وجه نداریم؛ به‌جایش پشتیبانی بسته‌تان را دارید که اصلاح‌ها را هم شامل می‌شود.",
      ),
    ],
  },
  {
    t: t("Support", "پشتیبانی"),
    items: [
      t(
        `Packages differ only in months of support (${PACKAGES.map((p) => `${p.nameEn}: ${num(p.supportMonths)}`).join(", ")}), counted from the day the site goes live.`,
        `بسته‌ها فقط در مدت پشتیبانی فرق دارند (${PACKAGES.map((p) => `${p.name}: ${num(p.supportMonths)} ماه`).join("، ")})؛ پشتیبانی از روز انتشار سایت حساب می‌شود.`,
      ),
      t(
        `Support covers ${SUPPORT_COVERS_EN}, with no limit on the number of changes during that time. New work, such as a section or feature the template does not have, is priced separately.`,
        `پشتیبانی شامل ${SUPPORT_COVERS} است و در این مدت تعداد اصلاح‌ها محدود نیست. کار تازه، مثل بخش یا امکانی که در قالب نیست، جدا قیمت‌گذاری می‌شود.`,
      ),
    ],
  },
  {
    t: t("Your content and details", "محتوا و اطلاعات شما"),
    items: [
      t("The texts, pictures and brand name you give us for the site must be yours, or you must have permission to use them.", "متن‌ها، عکس‌ها و نام تجاری‌ای که برای سایت می‌دهید باید مال خودتان باشد یا اجازه‌ی استفاده‌اش را داشته باشید."),
      t(
        "Your mobile number is used only for signing in and for news about your orders and tickets, and is never shared with anyone.",
        "شماره‌ی موبایل شما فقط برای ورود به حساب و خبر دادن درباره‌ی سفارش و تیکت‌ها به کار می‌رود و در اختیار کسی قرار نمی‌گیرد.",
      ),
    ],
  },
];

export function Terms() {
  const { t, num } = useLang();
  useEffect(() => {
    document.title = `${t("Terms and refunds", "قوانین و بازگشت وجه")} | site4site`;
  }, [t]);
  return (
    <UnitPage>
      <PageHead
        plate={t("Terms", "قوانین")}
        title={t("Terms and refunds", "قوانین و بازگشت وجه")}
        sub={t("Plain and clear: how you order, how you pay, and what happens if you don't like it.", "ساده و روشن: چطور سفارش می‌دهید، چطور پرداخت می‌کنید و اگر نپسندید چه می‌شود.")}
      />
      <div className="tr-guard">
        <b>{t("Don't like the finished site? The whole deposit comes back.", "سایت آماده را نپسندیدید؟ کل بیعانه برمی‌گردد.")}</b>
        <span>{t("You see the whole site before it goes live, and the decision is yours.", "قبل از انتشار، سایت کامل را می‌بینید و تصمیم با شماست.")}</span>
      </div>
      <div className="tr-list">
        {SECTIONS(t, num).map((s, i) => (
          <section key={i} className="tr-sec">
            <h2>
              <span aria-hidden="true">{num(i + 1)}</span>
              {s.t}
            </h2>
            <ul>
              {s.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="tr-ask">
        {t("Any questions? Ask in ", "سؤالی دارید؟ از ")}
        <Link to="/support">{t("support", "پشتیبانی")}</Link>
        {t(" or on the ", " یا ")}
        <Link to="/contact">{t("contact page", "تماس با ما")}</Link>
        {t(".", " بپرسید.")}
      </p>
    </UnitPage>
  );
}
