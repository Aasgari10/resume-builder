// The three site packages: the same site; every order reaches us at once, and the packages differ only in
// how soon work on the project starts. Shared by the pricing
// page, the order form and the order views. The keys match SiteOrderTier on the server.

import type { SiteOrderTier } from "./api";

const fa = (n: number) => n.toLocaleString("fa-IR");

/** The deposit paid once the price is agreed (million tomans); the rest is paid at delivery. */
export const DEPOSIT = 4;

/** The packages, from the regular queue to no queue at all. `glow` is how bright its lamp is. */
export const PACKAGES: { key: SiteOrderTier; name: string; kind: string; from: number; to: number; when: string; note: string; glow: number; d: string }[] = [
  {
    key: "STAIRS",
    name: "نوبت عادی",
    kind: "اقتصادی",
    from: 6,
    to: 14,
    when: "۴ روز بعد از سفارش",
    note: "سفارش همان لحظه به دست ما می‌رسد؛ کار روی پروژه‌ی شما ۴ روز بعد شروع می‌شود.",
    glow: 0.35,
    d: "M7 3h10 M7 21h10 M8 3c0 5 8 5 8 9s-8 4-8 9 M16 3c0 5-8 5-8 9",
  },
  {
    key: "LIFT",
    name: "نوبت سریع",
    kind: "سریع",
    from: 8,
    to: 16,
    when: "۲ روز بعد از سفارش",
    note: "سفارش همان لحظه به دست ما می‌رسد؛ کار روی پروژه‌ی شما ۲ روز بعد شروع می‌شود.",
    glow: 0.65,
    d: "M4 6l7 6-7 6z M13 6l7 6-7 6z",
  },
  {
    key: "BELL",
    name: "بدون نوبت",
    kind: "فوری",
    from: 10,
    to: 18,
    when: "همین امروز",
    note: "سفارش همان لحظه به دست ما می‌رسد و کار روی پروژه‌ی شما همین امروز شروع می‌شود.",
    glow: 1,
    d: "M13 2L4 14h7l-1 8 9-12h-7z",
  },
];

export const packageOf = (key: SiteOrderTier | null | undefined) => PACKAGES.find((p) => p.key === key) ?? null;

/** "اقتصادی · نوبت عادی · ۶ تا ۱۴ میلیون" */
export const packageLabel = (key: SiteOrderTier | null | undefined) => {
  const p = packageOf(key);
  return p ? `${p.kind} · ${p.name} · ${fa(p.from)} تا ${fa(p.to)} میلیون` : "—";
};
