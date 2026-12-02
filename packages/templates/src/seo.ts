import type { ResumeData } from "@rb/schema";
import { safeUrl } from "./format";

export type SeoOverrides = {
  title?: string | null;
  description?: string | null;
  image?: string | null;
  noindex?: boolean;
};

/**
 * The schema.org type each business template introduces itself as, so search engines show it as a
 * local business (map, hours, phone). Templates not listed are personal sites: a Person.
 */
export const BUSINESS_TYPE: Readonly<Record<string, string>> = {
  "boutique-shop": "ClothingStore",
  "golsara-shop": "Florist",
  "patio-shop": "Restaurant",
  "kafe-site": "CafeOrCoffeeShop",
  "ladiva-site": "BeautySalon",
  "cropit-site": "ProfessionalService",
  "tanin-site": "EntertainmentBusiness",
  "narenj-site": "LodgingBusiness",
  "escape-site": "EntertainmentBusiness",
  "therapy-site": "MedicalBusiness",
  "juno-shop": "ToyStore",
  "grogin-shop": "GroceryStore",
  "barg-shop": "BookStore",
  "homemart-shop": "HomeGoodsStore",
  "zarin-shop": "JewelryStore",
  "shirin-shop": "Bakery",
  "pulad-site": "ExerciseGym",
  "papo-shop": "PetStore",
  "arka-site": "HomeAndConstructionBusiness",
};

/** Page paths never listed for search engines: carts, checkout, accounts and the like. */
export const PRIVATE_PAGES = ["/cart", "/checkout", "/thanks", "/account", "/wishlist", "/search", "/support/tickets", "/track"];

/** The overrides written in the site's panel (data.site.seo), for the home page or one inner page. */
export function panelSeo(data: ResumeData, page = "/"): SeoOverrides {
  const s = data.site?.seo;
  if (!s) return {};
  const own = page === "/" ? { title: s.title, description: s.description } : (s.pages?.[page] ?? {});
  return { title: own.title, description: own.description, image: s.image, noindex: s.noindex };
}

export type SeoMeta = {
  title: string;
  description: string;
  image?: string;
  url?: string;
  lang: ResumeData["locale"];
  dir: "rtl" | "ltr";
  noindex: boolean;
  /** schema.org Person, serialized by the caller into application/ld+json. */
  jsonLd: Record<string, unknown>;
};

const DESCRIPTION_LIMIT = 160;

/** Shortens text at a word boundary, collapsing whitespace. */
export function truncate(text: string, limit: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/**
 * Builds page metadata from resume content. User overrides win when non-empty;
 * otherwise title is "Name – Job title" and description comes from the summary.
 */
export function buildSeo(data: ResumeData, overrides: SeoOverrides = {}, url?: string, templateId?: string): SeoMeta {
  const { basics } = data;
  const name = basics.fullName.trim();
  const separator = data.locale === "fa" ? "، " : " – ";

  const generatedTitle = [name, basics.jobTitle?.trim()].filter(Boolean).join(separator);
  const generatedDescription = basics.summary?.trim()
    ? truncate(basics.summary, DESCRIPTION_LIMIT)
    : [basics.jobTitle, basics.location].filter(Boolean).join(separator);

  const image = safeUrl(overrides.image ?? undefined) ?? safeUrl(basics.avatarUrl);
  const sameAs = basics.links.map((l) => safeUrl(l.url)).filter((u): u is string => Boolean(u));
  const business = templateId ? BUSINESS_TYPE[templateId] : undefined;
  const address = data.site?.address?.trim() || basics.location?.trim();

  const jsonLd: Record<string, unknown> = business
    ? {
        "@context": "https://schema.org",
        "@type": business,
        name,
        ...(overrides.description?.trim() || basics.summary ? { description: truncate(overrides.description?.trim() || basics.summary || "", 300) } : {}),
        ...(image ? { image } : {}),
        ...(url ? { url } : {}),
        ...(basics.phone ? { telephone: basics.phone } : {}),
        ...(basics.email ? { email: basics.email } : {}),
        ...(address ? { address: { "@type": "PostalAddress", streetAddress: address, addressCountry: "IR" } } : {}),
        ...(data.site?.mapUrl ? { hasMap: data.site.mapUrl } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      }
    : {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    ...(basics.jobTitle ? { jobTitle: basics.jobTitle } : {}),
    ...(basics.summary ? { description: truncate(basics.summary, 300) } : {}),
    ...(image ? { image } : {}),
    ...(url ? { url } : {}),
    ...(basics.location ? { address: { "@type": "PostalAddress", addressLocality: basics.location } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(data.skills.length ? { knowsAbout: data.skills.map((s) => s.name).filter(Boolean) } : {}),
      };

  return {
    title: overrides.title?.trim() || generatedTitle || name,
    description: overrides.description?.trim() || generatedDescription,
    image,
    url,
    lang: data.locale,
    dir: data.locale === "fa" ? "rtl" : "ltr",
    noindex: overrides.noindex ?? false,
    jsonLd,
  };
}
