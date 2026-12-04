// The three site packages: the same site, differing only in how long it is supported (support covers
// changes and fixes, so there is no count of revisions); fast delivery is an extra on any of them.
// Shared by the pricing page, the order form, the terms and the order views. The keys match
// SiteOrderTier on the server (STAIRS = پایه, LIFT = حرفه‌ای, BELL = ویژه).
//
// Prices are starting prices in million tomans; the final price is agreed on the phone.

import type { SiteOrderTier } from "./api";
import { tools, type LangTools } from "./site4site/lang";


/** The deposit, as a share of the agreed price; paid after the call, by card transfer. */
export const DEPOSIT_PERCENT = 30;

/** Fast delivery: work starts the same day and the site is ready sooner. Added to any package. */
export const RUSH = { price: 2, label: "تحویل فوری", en: "Fast delivery", note: "کار همان روز شروع می‌شود و سایت زودتر آماده است.", noteEn: "Work starts the same day and your site is ready sooner." };

/** What every package builds: the packages are the same site and differ only in how long we support it. */
export const INCLUDED = [
  { t: "سایت کامل با قالب دلخواه", s: "با متن، عکس، رنگ و اطلاعات کسب‌وکار شما", tEn: "A complete site from your template", sEn: "With your texts, pictures, colors and business details" },
  { t: "فروشگاه یا نوبت‌دهی آنلاین", s: "هر امکانی که قالبتان دارد، فعال و آماده", tEn: "Online shop or booking", sEn: "Everything your template offers, switched on and ready" },
  { t: "سئو و آماده برای گوگل", s: "عنوان و توضیح هر صفحه، نقشه‌ی سایت و معرفی کسب‌وکار به گوگل", tEn: "SEO, ready for Google", sEn: "Titles and descriptions for every page, a sitemap, your business described to Google" },
  { t: "پنل مدیریت فارسی", s: "محصول، نوبت، بلاگ و سئو را خودتان مدیریت می‌کنید", tEn: "A Persian management panel", sEn: "Manage products, bookings, the blog and SEO yourself" },
];

/** What support covers, in every package; only its length differs. */
export const SUPPORT_COVERS = "اصلاح و تغییرات سایت، رفع اشکال، پاسخ به سؤال‌ها و آموزش کار با پنل";
export const SUPPORT_COVERS_EN = "changes to the site, fixes, answers to your questions and help with the panel";

export type Package = {
  key: SiteOrderTier;
  name: string;
  nameEn: string;
  /** Who it is for, in a few words. */
  kind: string;
  kindEn: string;
  /** Starting price, million tomans. */
  from: number;
  /** Months of support after the site goes live. */
  supportMonths: number;
  /** The middle package is the one most customers pick. */
  best?: boolean;
  /** How bright its lamp is. */
  glow: number;
  d: string;
};

export const PACKAGES: Package[] = [
  { key: "STAIRS", name: "پایه", nameEn: "Basic", kind: "برای شروع", kindEn: "To get started", from: 15, supportMonths: 1, glow: 0.35, d: "M3 11l9-7 9 7 M5 10v10h14V10" },
  { key: "LIFT", name: "حرفه‌ای", nameEn: "Pro", kind: "پیشنهاد ما", kindEn: "Our pick", from: 18, supportMonths: 3, best: true, glow: 0.65, d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" },
  { key: "BELL", name: "ویژه", nameEn: "Premium", kind: "با خیال راحت", kindEn: "Peace of mind", from: 22, supportMonths: 6, glow: 1, d: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" },
];

export const packageOf = (key: SiteOrderTier | null | undefined) => PACKAGES.find((p) => p.key === key) ?? null;

/** "حرفه‌ای · ۳ ماه پشتیبانی · از ۱۸ میلیون" (or in English), with "+ تحویل فوری" when rush. */
export const packageLabel = (key: SiteOrderTier | null | undefined, rush = false, l: LangTools = tools("fa")) => {
  const p = packageOf(key);
  const { t, num } = l;
  return p
    ? `${t(p.nameEn, p.name)} · ${t(`${num(p.supportMonths)} months of support`, `${num(p.supportMonths)} ماه پشتیبانی`)} · ${t(`from ${num(p.from)}M tomans`, `از ${num(p.from)} میلیون`)}${rush ? ` · + ${t(RUSH.en, RUSH.label)}` : ""}`
    : "—";
};
