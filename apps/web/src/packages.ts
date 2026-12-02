// The three site packages, by how much is built, and fast delivery as an extra on any of them. Shared by
// the pricing page, the order form and the order views. The keys match SiteOrderTier on the server
// (from an earlier version: STAIRS = پایه, LIFT = حرفه‌ای, BELL = ویژه).
//
// Prices are starting prices in million tomans; the final price is agreed on the phone.

import type { SiteOrderTier } from "./api";

const fa = (n: number) => n.toLocaleString("fa-IR");

/** The deposit, as a share of the agreed price; paid after the call, by card transfer. */
export const DEPOSIT_PERCENT = 30;

/** Fast delivery: work starts the same day and the site is ready sooner. Added to any package. */
export const RUSH = { price: 2, label: "تحویل فوری", note: "کار همان روز شروع می‌شود و سایت زودتر آماده است." };

export type Package = {
  key: SiteOrderTier;
  name: string;
  /** Who it is for, in a few words. */
  kind: string;
  /** Starting price, million tomans. */
  from: number;
  items: string[];
  revisions: number;
  supportMonths: number;
  /** The middle package is the one most customers pick. */
  best?: boolean;
  /** How bright its lamp is. */
  glow: number;
  d: string;
};

export const PACKAGES: Package[] = [
  {
    key: "STAIRS",
    name: "پایه",
    kind: "برای معرفی کسب‌وکار",
    from: 6,
    items: ["قالب دلخواه با متن و عکس خودتان", "تا ۵ صفحه", "رنگ و فونت به سلیقه‌ی شما", "پنل مدیریت فارسی"],
    revisions: 2,
    supportMonths: 1,
    glow: 0.35,
    d: "M3 11l9-7 9 7 M5 10v10h14V10",
  },
  {
    key: "LIFT",
    name: "حرفه‌ای",
    kind: "برای فروش یا نوبت آنلاین",
    from: 10,
    items: ["همه‌ی امکانات پایه", "فروشگاه یا نوبت‌دهی آنلاین فعال", "صفحه‌های بیشتر", "تغییرات طراحی در قالب"],
    revisions: 3,
    supportMonths: 2,
    best: true,
    glow: 0.65,
    d: "M4 6h16l-2 9H6z M9 20a1 1 0 1 0 0-.1 M17 20a1 1 0 1 0 0-.1",
  },
  {
    key: "BELL",
    name: "ویژه",
    kind: "برای برندهای جدی",
    from: 16,
    items: ["همه‌ی امکانات حرفه‌ای", "شخصی‌سازی بیشتر طراحی", "سئوی اولیه", "آموزش کار با پنل"],
    revisions: 4,
    supportMonths: 3,
    glow: 1,
    d: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z",
  },
];

export const packageOf = (key: SiteOrderTier | null | undefined) => PACKAGES.find((p) => p.key === key) ?? null;

/** "حرفه‌ای · از ۱۰ میلیون", with "+ تحویل فوری" when rush. */
export const packageLabel = (key: SiteOrderTier | null | undefined, rush = false) => {
  const p = packageOf(key);
  return p ? `${p.name} · از ${fa(p.from)} میلیون${rush ? ` · + ${RUSH.label}` : ""}` : "—";
};
