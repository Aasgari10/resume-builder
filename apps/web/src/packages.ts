// The three site packages: the same site, taken up sooner or later after the order. Shared by the pricing
// page, the order form and the order views. The keys match SiteOrderTier on the server.

import type { SiteOrderTier } from "./api";

const fa = (n: number) => n.toLocaleString("fa-IR");

/** The deposit paid once the price is agreed (million tomans); the rest is paid at delivery. */
export const DEPOSIT = 4;

/** The packages: the way up to our unit, from the stairs to ringing the bell. `glow` is how bright its lamp is. */
export const PACKAGES: { key: SiteOrderTier; name: string; kind: string; from: number; to: number; when: string; note: string; glow: number; d: string }[] = [
  {
    key: "STAIRS",
    name: "از پله‌ها",
    kind: "اقتصادی",
    from: 6,
    to: 14,
    when: "۴ روز بعد",
    note: "سفارش شما ۴ روز بعد از ثبت به دست ما می‌رسد و بررسی می‌شود.",
    glow: 0.35,
    d: "M3 20h4v-4h4v-4h4V8h4V4h2",
  },
  {
    key: "LIFT",
    name: "با آسانسور",
    kind: "سریع",
    from: 8,
    to: 16,
    when: "۲ روز بعد",
    note: "سفارش شما ۲ روز بعد از ثبت به دست ما می‌رسد و بررسی می‌شود.",
    glow: 0.65,
    d: "M5 3h14v18H5z M12 3v18 M8.5 9l-1.5 2h3z M15.5 11l1.5-2h-3z",
  },
  {
    key: "BELL",
    name: "زنگ مستقیم",
    kind: "فوری",
    from: 10,
    to: 18,
    when: "همین امروز",
    note: "سفارش شما همان لحظه به دست ما می‌رسد و همین امروز بررسی می‌شود.",
    glow: 1,
    d: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 20a2 2 0 0 0 4 0 M12 3v2",
  },
];

export const packageOf = (key: SiteOrderTier | null | undefined) => PACKAGES.find((p) => p.key === key) ?? null;

/** "اقتصادی · از پله‌ها · ۶ تا ۱۴ میلیون" */
export const packageLabel = (key: SiteOrderTier | null | undefined) => {
  const p = packageOf(key);
  return p ? `${p.kind} · ${p.name} · ${fa(p.from)} تا ${fa(p.to)} میلیون` : "—";
};
