// About (unit 21): who builds the sites and why to choose them. The same story is short enough to be
// read in one screen on a phone. Texts are [English, Persian] pairs.

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SITE_TEMPLATES } from "@rb/templates";
import ali from "./art/ali.svg?raw";
import support from "./art/support.svg?raw";
import { PageHead, UnitPage } from "./Shell";
import { PACKAGES } from "../packages";
import { unitByKey, unitPlate } from "./units";
import { useLang } from "./lang";
import "./pages.css";

type Pair = readonly [string, string];

const WHY: { d: string; t: Pair; s: Pair }[] = [
  {
    d: "M4 4h7v7H4z M13 4h7v4h-7z M13 10h7v10h-7z M4 13h7v7H4z",
    t: ["Try it first", "اول امتحان کنید"],
    s: ["Try every template with its management panel, then order.", "هر قالب را با پنل مدیریتش امتحان کنید، بعد سفارش دهید."],
  },
  {
    d: "M13 2 4 14h7l-1 8 9-12h-7z",
    t: ["Fast", "سریع"],
    s: ["Pick a template; your site is ready in a few days.", "قالب را انتخاب کنید؛ سایت در چند روز آماده است."],
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
    t: ["Ready for Google", "آماده برای گوگل"],
    s: ["SEO for every page, a sitemap and your business described to Google; you can tune it from your own panel too.", "سئوی هر صفحه، نقشه‌ی سایت و معرفی کسب‌وکار به گوگل؛ از پنل خودتان هم تنظیمش می‌کنید."],
  },
  {
    d: "M4 12a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-1v-6h3 M4 13h3v6H6a2 2 0 0 1-2-2z",
    t: ["By your side", "کنار شما"],
    s: ["We keep answering your questions after delivery.", "بعد از تحویل هم پاسخ‌گوی سؤال‌هایتان هستیم."],
  },
];

/** Trying a template before ordering it. */
const TRY: { t: Pair; s: Pair }[] = [
  { t: ["Open a template", "قالب را باز کنید"], s: ["On the templates page, press “Try and order”; the whole site opens with sample content.", "از صفحه‌ی قالب‌ها، «امتحان و سفارش» را بزنید؛ سایت کامل با داده‌ی نمونه باز می‌شود."] },
  { t: ["Work with its panel", "با پنلش کار کنید"], s: ["Add products, a menu or bookings, change texts and pictures; just like the day the site is yours.", "محصول، منو یا نوبت اضافه کنید، متن و عکس را عوض کنید؛ درست مثل روزی که سایت مال شماست."] },
  { t: ["Shop like a customer", "مثل مشتری خرید کنید"], s: ["Place a test order or booking and see how it arrives in the panel.", "یک سفارش یا رزرو آزمایشی بگذارید و ببینید در پنل مدیریت چطور می‌رسد."] },
  { t: ["Sure? Order it", "مطمئن شدید؟ سفارش دهید"], s: ["We build that same template with your business's details.", "همان قالب را با اطلاعات کسب‌وکار خودتان برایتان می‌سازیم."] },
];

const PEOPLE: { art: string; name: Pair; role: Pair; text: Pair; tags: Pair[] }[] = [
  {
    art: ali,
    name: ["Ali Asgari", "علی عسگری"],
    role: ["Building manager · Full-stack web developer", "مدیر ساختمان · برنامه‌نویس فول‌استک وب"],
    text: [
      "I design and build every site4site template, from how the pages look to the management panel and the code behind them. I try to make every site fast, simple and easy for its owner.",
      "طراحی و ساخت همه‌ی قالب‌های site4site با من است؛ از ظاهر صفحه‌ها تا پنل مدیریت و کدی که پشتشان کار می‌کند. سعی می‌کنم هر سایت سریع، ساده و برای صاحبش راحت باشد.",
    ],
    tags: [
      ["React", "React"],
      ["TypeScript", "TypeScript"],
      ["Node.js", "Node.js"],
      ["UI design", "طراحی رابط کاربری"],
    ],
  },
  {
    art: support,
    name: ["Support team", "تیم پشتیبانی"],
    role: ["At your service", "در خدمت شماست"],
    text: [
      "From choosing a template to delivery and after it, we are with you: we answer your questions, follow up the changes you want and show you how to work with the management panel.",
      "از انتخاب قالب تا تحویل سایت و بعد از آن، کنارتان هستیم: به سؤال‌هایتان جواب می‌دهیم، تغییرهایی که می‌خواهید را پیگیری می‌کنیم و کار با پنل مدیریت را یادتان می‌دهیم.",
    ],
    tags: [
      ["Order follow-up", "پیگیری سفارش"],
      ["Panel training", "آموزش پنل"],
      ["Changes after delivery", "تغییرات بعد از تحویل"],
    ],
  },
];

export function About() {
  const { t, num } = useLang();
  const tr = (p: Pair) => t(p[0], p[1]);
  useEffect(() => {
    document.title = `${t("About", "درباره‌ی ما")} | site4site`;
  }, [t]);
  const months = num(Math.max(...PACKAGES.map((p) => p.supportMonths)));
  return (
    <UnitPage current="about">
      <PageHead plate={unitPlate(unitByKey("about"), t, num)} title={t("About", "درباره‌ی ما")} sub={t("A few developers and designers whose lights stay on at night.", "چند برنامه‌نویس و طراح که شب‌ها هم چراغشان روشن است.")} />

      <div className="ab-top">
        <div className="ab-paper">
          <span className="q" aria-hidden="true">
            {t("?", "؟")}
          </span>
          <p>
            <b>site4site</b>
            {t(
              " is a small building full of people whose job is making websites. We designed every template you see ourselves, and we tailor it to your business.",
              " یک ساختمان کوچک است با آدم‌هایی که کارشان ساختن سایت است. هر قالبی که می‌بینید را خودمان طراحی کرده‌ایم و برای کسب‌وکار شما شخصی‌سازی می‌کنیم.",
            )}
          </p>
          <p>
            {t(
              "From online shops and booking to personal sites and resumes: you pick the template, we deliver the site, and we stay with you after delivery.",
              "از فروشگاه و رزرو آنلاین تا سایت شخصی و رزومه؛ شما قالب را انتخاب می‌کنید، ما سایت را تحویل می‌دهیم و بعد از تحویل هم کنارتان هستیم.",
            )}
          </p>
        </div>
        <div className="ab-stats">
          <div>
            <b>{num(SITE_TEMPLATES.length)}+</b>
            <small>{t("ready-made templates", "قالب آماده")}</small>
          </div>
          <div>
            <b>{t(`Up to ${months} months`, `تا ${months} ماه`)}</b>
            <small>{t("of support after delivery", "پشتیبانی بعد از تحویل")}</small>
          </div>
          <div>
            <b>{t("Free", "رایگان")}</b>
            <small>{t("to try a template with its panel", "امتحان قالب با پنل")}</small>
          </div>
        </div>
      </div>

      <h2 className="s4-h2">{t("Why us?", "چرا ما؟")}</h2>
      <div className="ab-why">
        {WHY.map((w) => (
          <div key={w.d} className="w">
            <span className="ring" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={w.d} />
              </svg>
            </span>
            <b>{tr(w.t)}</b>
            <span className="d">{tr(w.s)}</span>
          </div>
        ))}
      </div>

      <section className="ab-try" aria-labelledby="ab-try-h">
        <div className="ab-try-text">
          <span className="ab-try-tag">{t("Free, no sign-up", "بدون ثبت‌نام و رایگان")}</span>
          <h2 id="ab-try-h">{t("Own the site for a day before you buy", "قبل از خرید، یک روز صاحب سایت باشید")}</h2>
          <p>
            {t(
              "Every template here is a real, complete website, not a picture. Open one and work with its management panel as if you owned that business: add a product or a service, change the texts and pictures, place a test order or booking and see how it reaches you in the panel. When you're sure, order that template.",
              "هر قالب این‌جا یک سایت واقعی و کامل است، نه یک عکس. بازش کنید و مثل صاحب همان کسب‌وکار با پنل مدیریتش کار کنید: محصول یا خدمت اضافه کنید، متن‌ها و عکس‌ها را عوض کنید، یک سفارش یا نوبت آزمایشی ثبت کنید و ببینید در پنل چطور به دستتان می‌رسد. هر وقت مطمئن شدید، همان قالب را سفارش دهید.",
            )}
          </p>
          <Link to="/templates" className="s4-btn main">
            {t("Try a template", "امتحان یک قالب")}
          </Link>
        </div>
        <ol className="ab-try-steps">
          {TRY.map((x, i) => (
            <li key={x.t[0]}>
              <span className="n" aria-hidden="true">
                {num(i + 1)}
              </span>
              <b>{tr(x.t)}</b>
              <span>{tr(x.s)}</span>
            </li>
          ))}
        </ol>
      </section>

      <h2 className="s4-h2">{t("The residents", "ساکنان ساختمان")}</h2>
      <div className="ab-team">
        {PEOPLE.map((p, i) => (
          <div key={p.name[0]} className={`row ${i % 2 ? "flip" : ""}`}>
            <span className="pic" dangerouslySetInnerHTML={{ __html: p.art }} />
            <div className="bio">
              <b>{tr(p.name)}</b>
              <small>{tr(p.role)}</small>
              <p>{tr(p.text)}</p>
              <div className="ab-tags">
                {p.tags.map((x) => (
                  <span key={x[0]}>{tr(x)}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="ab-cta">
        <Link to="/templates" className="s4-btn main">
          {t("Order a site", "سفارش سایت")}
        </Link>
        <Link to="/" className="s4-btn ghost">
          {t("Back to the building", "بازگشت به ساختمان")}
        </Link>
      </div>
    </UnitPage>
  );
}
