// Public entry point of @rb/templates.
import { ClassicResume } from "./classic-resume";
import { MinimalPortfolio } from "./minimal-portfolio";
import { BannerResume } from "./pdf/banner";
import { CardResume } from "./pdf/card";
import { DiagonalResume } from "./pdf/diagonal";
import { NightResume } from "./pdf/night";
import { TimelineResume } from "./pdf/timeline";
import { ColumnResume } from "./pdf/column";
import { LineResume } from "./pdf/line";
import { SidebarResume } from "./pdf/sidebar";
import { SoftResume } from "./pdf/soft";
import { BentoPortfolio } from "./web/bento";
import { SplitPortfolio } from "./web/split";
import { StudioPortfolio } from "./web/studio";
import { VitrinePortfolio, vitrinePages } from "./web/vitrine";
import { AsemanPortfolio, ASEMAN_BLOCKS, asemanPages, asemanSample } from "./web/aseman";
import { GRID_BLOCKS, GRID_OPTIONAL_PAGES, GridPortfolio, gridPages, gridSample } from "./web/grid";
import { VITRINE_OPTIONAL_PAGES } from "./web/vitrine";
import { VCARD_OPTIONAL_PAGES, VcardPortfolio, vcardPages, vcardSample } from "./web/vcard";
import { CODE_BLOCKS, CodePortfolio, codePages, codeSample } from "./web/code";
import { SIMPLE_BLOCKS, SimplePortfolio, simplePages, simpleSample } from "./web/simple";
import { SEPID_BLOCKS, SEPID_OPTIONAL_PAGES, SepidPortfolio, sepidPages, sepidSample } from "./web/sepid";
import { BOUTIQUE_BLOCKS, BoutiqueShop, boutiquePages, boutiqueSample } from "./web/boutique";
import { GOLSARA_BLOCKS, GOLSARA_OPTIONAL_PAGES, GolsaraShop, golsaraPages, golsaraSample } from "./web/golsara";
import { ARKA_BLOCKS, ARKA_OPTIONAL_PAGES, ArkaShop, arkaPages, arkaSample } from "./web/arka";
import { PAPO_BLOCKS, PAPO_OPTIONAL_PAGES, PapoShop, papoPages, papoSample } from "./web/papo";
import { PULAD_BLOCKS, PULAD_OPTIONAL_PAGES, PuladShop, puladPages, puladSample } from "./web/pulad";
import { SHIRIN_BLOCKS, SHIRIN_OPTIONAL_PAGES, ShirinShop, shirinPages, shirinSample } from "./web/shirin";
import { ZARIN_BLOCKS, ZARIN_OPTIONAL_PAGES, ZarinShop, zarinPages, zarinSample } from "./web/zarin";
import { HOMEMART_BLOCKS, HomeMartShop, homemartPages, homemartSample } from "./web/homemart";
import { PATIO_BLOCKS, PATIO_OPTIONAL_PAGES, PatioShop, patioPages, patioSample } from "./web/patio";
import { BARG_SCRIPT, TANIN_SCRIPT } from "./web/scripts";
import { TANIN_BLOCKS, TANIN_OPTIONAL_PAGES, TaninSite, taninPages, taninSample } from "./web/tanin";
import { ESCAPE_BLOCKS, ESCAPE_OPTIONAL_PAGES, EscapeSite, escapePages, escapeSample } from "./web/escape";
import { NARENJ_BLOCKS, NARENJ_OPTIONAL_PAGES, NarenjSite, narenjPages, narenjSample } from "./web/narenj";
import { THERAPY_BLOCKS, THERAPY_OPTIONAL_PAGES, TherapySite, therapyPages, therapySample } from "./web/therapy";
import { CROPIT_BLOCKS, CROPIT_OPTIONAL_PAGES, CropitSite, cropitPages, cropitSample } from "./web/cropit";
import { LADIVA_BLOCKS, LADIVA_OPTIONAL_PAGES, LadivaSite, ladivaPages, ladivaSample } from "./web/ladiva";
import { KAFE_BLOCKS, KAFE_OPTIONAL_PAGES, KafeSite, kafePages, kafeSample } from "./web/kafe";
import { JUNO_BLOCKS, JUNO_OPTIONAL_PAGES, JunoShop, junoPages, junoSample } from "./web/juno";
import { BARG_BLOCKS, BARG_OPTIONAL_PAGES, BargShop, bargPages, bargSample } from "./web/barg";
import { GROGIN_BLOCKS, GROGIN_OPTIONAL_PAGES, GroginShop, groginPages, groginSample } from "./web/grogin";
import type { ResumeData } from "@rb/schema";
import type { TemplateDefinition, TemplateTag } from "./types";

export type { TemplateDefinition, TemplateProps, TemplateTag } from "./types";
export { sampleResume } from "./sample";
export { SITE_SCRIPTS, inlineScript } from "./web/scripts";
export { withPlaceholders } from "./placeholders";
export { isDummyUrl } from "./format";
export { Silhouette } from "./avatar";
export { formatPeriod, formatYearMonth, safeUrl } from "./format";
export { BUSINESS_TYPE, PRIVATE_PAGES, buildSeo, panelSeo, truncate, type SeoMeta, type SeoOverrides } from "./seo";

const minimalPortfolio: TemplateDefinition = {
  id: "minimal-portfolio",
  name: "مینیمال",
  kind: "PORTFOLIO",
  component: MinimalPortfolio,
};

const classicResume: TemplateDefinition = {
  id: "classic-pdf",
  name: "کلاسیک",
  kind: "PDF",
  component: ClassicResume,
};

const pdf = (
  id: string,
  name: string,
  component: TemplateDefinition["component"],
  tags: readonly TemplateTag[]
): TemplateDefinition => ({ id, name, kind: "PDF", component, tags });

/** Printable resume templates, in the order shown to users. */
export const PDF_TEMPLATES: readonly TemplateDefinition[] = [
  pdf("sidebar-pdf", "ستون رنگی", SidebarResume, ["sidebar", "creative", "photo"]),
  pdf("soft-pdf", "ستون روشن", SoftResume, ["sidebar", "formal", "photo"]),
  pdf("banner-pdf", "سربرگ", BannerResume, ["creative", "photo"]),
  pdf("card-pdf", "کارت", CardResume, ["creative", "photo"]),
  pdf("column-pdf", "ستون عکس‌دار", ColumnResume, ["sidebar", "creative", "photo"]),
  pdf("timeline-pdf", "مسیر", TimelineResume, ["sidebar", "creative", "photo"]),
  pdf("diagonal-pdf", "مورب", DiagonalResume, ["formal", "photo"]),
  pdf("night-pdf", "شب", NightResume, ["dark", "creative", "photo"]),
  pdf("line-pdf", "خطی", LineResume, ["formal", "photo"]),
  { ...classicResume, tags: ["formal"] },
];

const web = (id: string, name: string, component: TemplateDefinition["component"]): TemplateDefinition => ({
  id,
  name,
  kind: "PORTFOLIO",
  component,
});

/** Website templates, in the order shown to users. */
export const PORTFOLIO_TEMPLATES: readonly TemplateDefinition[] = [
  { ...web("vitrine-portfolio", "ویترین", VitrinePortfolio), pages: vitrinePages, optionalPages: VITRINE_OPTIONAL_PAGES },
  { ...web("aseman-portfolio", "آسمان", AsemanPortfolio), pages: asemanPages, sample: asemanSample, blocks: ASEMAN_BLOCKS },
  { ...web("grid-portfolio", "گرید", GridPortfolio), pages: gridPages, sample: gridSample, optionalPages: GRID_OPTIONAL_PAGES, blocks: GRID_BLOCKS },
  { ...web("vcard-portfolio", "کارت", VcardPortfolio), pages: vcardPages, sample: vcardSample, optionalPages: VCARD_OPTIONAL_PAGES },
  { ...web("code-portfolio", "کد", CodePortfolio), pages: codePages, sample: codeSample, blocks: CODE_BLOCKS },
  { ...web("simple-portfolio", "ساده", SimplePortfolio), pages: simplePages, sample: simpleSample, blocks: SIMPLE_BLOCKS },
  { ...web("sepid-portfolio", "سپید", SepidPortfolio), pages: sepidPages, sample: sepidSample, optionalPages: SEPID_OPTIONAL_PAGES, blocks: SEPID_BLOCKS },
  { ...web("boutique-shop", "بوتیک (فروشگاه)", BoutiqueShop), pages: boutiquePages, sample: boutiqueSample, blocks: BOUTIQUE_BLOCKS, shop: true, panel: { extras: { perks: "✨ ویژگی‌های فروشگاه" } } },
  { ...web("golsara-shop", "گل‌سرا (گل‌فروشی)", GolsaraShop), pages: golsaraPages, sample: golsaraSample, blocks: GOLSARA_BLOCKS, optionalPages: GOLSARA_OPTIONAL_PAGES, shop: true, panel: { extras: { perks: "✨ ویژگی‌های فروشگاه" }, hide: ["quotes"] } },
  { ...web("patio-shop", "پاتیوتایم (رستوران)", PatioShop), pages: patioPages, sample: patioSample, blocks: PATIO_BLOCKS, optionalPages: PATIO_OPTIONAL_PAGES, shop: true, bookings: true, panel: { hide: ["banners", "extras"] } },
  { ...web("kafe-site", "کورتو (کافه)", KafeSite), pages: kafePages, sample: kafeSample, blocks: KAFE_BLOCKS, optionalPages: KAFE_OPTIONAL_PAGES, shop: true, menu: true, sells: true, panel: { extras: { perks: "☕ آنچه ارائه می‌دهیم (آیکون‌ها)", stats: "🔢 اعداد", brands: "🏷 آرم همکاران" } } },
  { ...web("ladiva-site", "لا دیوا (آرایشگاه)", LadivaSite), pages: ladivaPages, sample: ladivaSample, blocks: LADIVA_BLOCKS, optionalPages: LADIVA_OPTIONAL_PAGES, shop: true, services: true, bookings: true, panel: { extras: { perks: "📍 شعبه‌ها (صفحه‌ی تماس)", stats: "🔢 اعداد", brands: "📰 لوگوی رسانه‌ها" } } },
  { ...web("cropit-site", "کراپ ایت (آتلیه عکاسی)", CropitSite), pages: cropitPages, sample: cropitSample, blocks: CROPIT_BLOCKS, optionalPages: CROPIT_OPTIONAL_PAGES, shop: true, menu: true, studio: true, bookings: true, panel: { extras: { perks: "🎯 خدمات ما (۶ خدمت با آیکون)", brands: "🤝 لوگوی همکاران" }, hide: ["text-pages"] } },
  { ...web("tanin-site", "طنین (استودیوی موسیقی)", TaninSite), pages: taninPages, sample: taninSample, blocks: TANIN_BLOCKS, optionalPages: TANIN_OPTIONAL_PAGES, script: TANIN_SCRIPT, shop: true, rental: true, bookings: true, panel: { extras: { perks: "✨ ویژگی‌ها (۴ مورد با آیکون)", stats: "🔢 اعداد", brands: "🤝 لوگوی همکاران" }, hide: ["banners", "text-pages"], faqCategories: true } },
  { ...web("narenj-site", "نارنج (اقامتگاه)", NarenjSite), pages: narenjPages, sample: narenjSample, blocks: NARENJ_BLOCKS, optionalPages: NARENJ_OPTIONAL_PAGES, shop: true, stay: true, bookings: true, panel: { extras: { perks: "🛎 نوار امکانات صفحه‌ی اول (۶ مورد)", stats: "✨ ویژگی‌های صفحه‌ی درباره (۶ مورد)", trust: "🏅 آرم‌های پایین صفحه" } } },
  { ...web("escape-site", "گریزگاه (اتاق فرار)", EscapeSite), pages: escapePages, sample: escapeSample, blocks: ESCAPE_BLOCKS, optionalPages: ESCAPE_OPTIONAL_PAGES, shop: true, escape: true, bookings: true, panel: { extras: { perks: "🧩 «بازی‌های ما مناسب‌اند برای» (۴ مورد)", stats: "🔢 اعداد صفحه‌ی درباره" }, hide: ["banners", "categories", "text-pages"] } },
  { ...web("therapy-site", "مهرپویا (مطب روان‌شناسی)", TherapySite), pages: therapyPages, sample: therapySample, blocks: THERAPY_BLOCKS, optionalPages: THERAPY_OPTIONAL_PAGES, shop: true, clinic: true, bookings: true, panel: { extras: { perks: "📚 ویژگی‌های کنار کتاب (۴ ویژگی)" }, hide: ["banners", "quotes", "text-pages"] } },
  { ...web("juno-shop", "جونو (اسباب‌بازی)", JunoShop), pages: junoPages, sample: junoSample, blocks: JUNO_BLOCKS, optionalPages: JUNO_OPTIONAL_PAGES, shop: true, panel: { extras: { perks: "✨ ویژگی‌های فروشگاه", brands: "🏷 آرم مشتری‌ها", trust: "💳 آرم‌های پایین صفحه" } } },
  { ...web("grogin-shop", "گروگین (سوپرمارکت)", GroginShop), pages: groginPages, sample: groginSample, blocks: GROGIN_BLOCKS, optionalPages: GROGIN_OPTIONAL_PAGES, shop: true, panel: { extras: { perks: "✨ ویژگی‌های فروشگاه", brands: "🏷 برندهای محبوب", trust: "💳 آرم‌های پایین صفحه" }, hide: ["quotes"] } },
  { ...web("barg-shop", "برگ (کتاب‌فروشی)", BargShop), pages: bargPages, sample: bargSample, blocks: BARG_BLOCKS, optionalPages: BARG_OPTIONAL_PAGES, script: BARG_SCRIPT, shop: true, panel: { extras: { perks: "✨ چهار ویژگی فروشگاه", stats: "🔢 نوار متحرک اعداد", brands: "✍️ نویسندگان محبوب", trust: "💳 آرم‌های پایین صفحه" } } },
  { ...web("homemart-shop", "هوم‌مارت (فروشگاه لوازم خانگی)", HomeMartShop), pages: homemartPages, sample: homemartSample, blocks: HOMEMART_BLOCKS, shop: true, panel: { extras: { perks: "✨ ویژگی‌های فروشگاه" } } },
  { ...web("zarin-shop", "زرین (طلا و جواهر)", ZarinShop), pages: zarinPages, sample: zarinSample, blocks: ZARIN_BLOCKS, optionalPages: ZARIN_OPTIONAL_PAGES, shop: true, gold: true, panel: { extras: { perks: "✨ ویژگی‌ها (صفحه‌ی محصول و درباره)", stats: "🎯 مأموریت و چشم‌انداز (صفحه‌ی درباره)", brands: "👥 اعضای تیم (صفحه‌ی درباره)", trust: "🏷 آرم برندها (صفحه‌ی اول)" } } },
  { ...web("shirin-shop", "شیرین (شیرینی‌پزی)", ShirinShop), pages: shirinPages, sample: shirinSample, blocks: SHIRIN_BLOCKS, optionalPages: SHIRIN_OPTIONAL_PAGES, shop: true, bookings: true, cake: true, panel: { extras: { perks: "✨ ویژگی‌ها (صفحه‌ی محصول و درباره)", stats: "🎯 مأموریت و چشم‌انداز (صفحه‌ی درباره)", brands: "👥 قنادهای ما (صفحه‌ی درباره)" } } },
  { ...web("pulad-site", "پولاد (باشگاه ورزشی)", PuladShop), pages: puladPages, sample: puladSample, blocks: PULAD_BLOCKS, optionalPages: PULAD_OPTIONAL_PAGES, shop: true, bookings: true, gym: true, panel: { extras: { perks: "💪 «چرا ما» (۳ مورد اول) و دو ویژگی کنار عکس گرد (مورد ۴ و ۵)", stats: "🔢 اعداد صفحه‌ی درباره" } } },
  { ...web("papo-shop", "پاپو (پت‌شاپ)", PapoShop), pages: papoPages, sample: papoSample, blocks: PAPO_BLOCKS, optionalPages: PAPO_OPTIONAL_PAGES, shop: true, services: true, bookings: true, pet: true, panel: { extras: { perks: "🐾 نوار قهوه‌ای ویژگی‌ها (۳ مورد)", stats: "📊 درصدهای «چرا ما»" } } },
  { ...web("arka-site", "آرکا (معماری و دکوراسیون)", ArkaShop), pages: arkaPages, sample: arkaSample, blocks: ARKA_BLOCKS, optionalPages: ARKA_OPTIONAL_PAGES, shop: true, bookings: true, arch: true, panel: { extras: { perks: "🧭 روند کار (صفحه‌ی خدمات)", stats: "🏆 افتخارات (سال، عنوان، متن)" } } },
  minimalPortfolio,
  web("studio-portfolio", "استودیو", StudioPortfolio),
  web("split-portfolio", "دوستونه", SplitPortfolio),
  web("bento-portfolio", "کارت‌ها", BentoPortfolio),
];

/** Registry of available templates, keyed by Template.id in the database. */
export const TEMPLATES: Readonly<Record<string, TemplateDefinition>> = Object.fromEntries(
  [...PORTFOLIO_TEMPLATES, ...PDF_TEMPLATES].map((t) => [t.id, t])
);

/** Website templates offered for new sites: those that support click-to-edit (multi-page ones). */
export const SITE_TEMPLATES: readonly TemplateDefinition[] = PORTFOLIO_TEMPLATES.filter((t) => t.pages);

export const DEFAULT_PORTFOLIO_TEMPLATE_ID = "vitrine-portfolio";
export const DEFAULT_PDF_TEMPLATE_ID = "sidebar-pdf";

/** The printable template with this id, or the default one. */
export function getPdfTemplate(id: string | undefined): TemplateDefinition {
  const found = id ? TEMPLATES[id] : undefined;
  return found?.kind === "PDF" ? found : TEMPLATES[DEFAULT_PDF_TEMPLATE_ID]!;
}

/** Normalizes a request path ("/about/" → "/about", "" → "/"). */
export function normalizePagePath(path: string): string {
  let clean = path;
  try {
    clean = decodeURIComponent(path);
  } catch {
    /* keep it as is */
  }
  clean = "/" + clean.split(/[?#]/)[0]!.replace(/^\/+|\/+$/g, "");
  return clean;
}

/** The page to render for a path, or null when this template and content have no such page. */
export function resolvePage(template: TemplateDefinition, data: ResumeData, path: string): string | null {
  const page = normalizePagePath(path);
  if (page === "/") return "/";
  if (!template.pages) return null;
  return template.pages(data).find((p) => normalizePagePath(p) === page) ?? null;
}

const PAGE_TITLES: Record<string, Record<ResumeData["locale"], string>> = {
  "/gallery": { fa: "گالری", en: "Gallery" },
  "/about": { fa: "درباره‌ی من", en: "About" },
  "/reservation": { fa: "رزرو میز", en: "Reservation" },
  "/resume": { fa: "رزومه", en: "Resume" },
  "/credentials": { fa: "سوابق", en: "Credentials" },
  "/works": { fa: "نمونه‌کارها", en: "Works" },
  "/services": { fa: "خدمات", en: "Services" },
  "/contact": { fa: "تماس", en: "Contact" },
  "/shop": { fa: "فروشگاه", en: "Shop" },
  "/cart": { fa: "سبد خرید", en: "Cart" },
  "/wishlist": { fa: "علاقه‌مندی‌ها", en: "Wishlist" },
  "/search": { fa: "جست‌وجو", en: "Search" },
  "/checkout": { fa: "ثبت سفارش", en: "Checkout" },
  "/thanks": { fa: "سفارش ثبت شد", en: "Order placed" },
  "/account": { fa: "حساب کاربری", en: "My account" },
  "/support": { fa: "پشتیبانی", en: "Support" },
  "/support/tickets": { fa: "تیکت‌های من", en: "My tickets" },
  "/faq": { fa: "سؤالات متداول", en: "FAQ" },
  "/blog": { fa: "بلاگ", en: "Blog" },
  "/booking": { fa: "نوبت آنلاین", en: "Booking" },
  "/team": { fa: "تیم ما", en: "Our team" },
  "/menu": { fa: "منو", en: "Menu" },
  "/offer": { fa: "آنچه ارائه می‌دهیم", en: "What we offer" },
  "/offers": { fa: "پیشنهادها و تخفیف‌ها", en: "Offers" },
  "/custom": { fa: "سفارش کیک سفارشی", en: "Custom cake" },
  "/rooms": { fa: "اتاق‌ها", en: "Rooms" },
  "/track": { fa: "پیگیری رزرو", en: "Track a booking" },
};

/** Title of an inner page for the browser tab ("About", a project's name); empty for the home page. */
export function pageTitle(data: ResumeData, page: string): string {
  if (page.startsWith("/projects/")) {
    return data.projects.find((p) => `/projects/${encodeURIComponent(p.id)}` === page)?.title ?? "";
  }
  if (page.startsWith("/room/")) return data.site?.shop?.products.find((p) => `/room/${p.id}` === page)?.name ?? "";
  if (page.startsWith("/product/")) return data.site?.shop?.products.find((p) => `/product/${p.id}` === page)?.name ?? "";
  if (page.startsWith("/page/")) return data.site?.shop?.pages?.find((p) => `/page/${p.slug}` === page)?.title ?? "";
  if (page.startsWith("/blog/")) return data.site?.shop?.posts?.find((p) => `/blog/${p.id}` === page)?.title ?? "";
  if (page.startsWith("/category/")) return data.site?.shop?.categories.find((c) => `/category/${c.id}` === page)?.name ?? "";
  return PAGE_TITLES[page]?.[data.locale] ?? "";
}

/** Looks up a template, falling back to the default portfolio template for unknown ids. */
export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES[id] ?? minimalPortfolio;
}

export { PAGE_PRESETS, SITE_PALETTES, ownColors, pageColorsFrom, siteTheme, type PageColors } from "./palettes";
