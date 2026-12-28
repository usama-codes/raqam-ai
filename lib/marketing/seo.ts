// lib/marketing/seo.ts — Search and share metadata for the public pages.
import type { Metadata } from "next";
import { withLang, type MarketingLang } from "./features";

export const SITE_URL = "https://raqamai.tech";
export const SITE_NAME = "Raqam AI";

export function absoluteUrl(path: string, lang: MarketingLang = "ur"): string {
  return `${SITE_URL}${withLang(path, lang)}`;
}

/** The same page in each language, for hreflang. Urdu is the default. */
export function languageAlternates(path: string) {
  return {
    ur: absoluteUrl(path, "ur"),
    en: absoluteUrl(path, "en"),
    "x-default": absoluteUrl(path, "ur"),
  };
}

export function marketingMetadata({
  path,
  lang,
  title,
  description,
}: {
  path: string;
  lang: MarketingLang;
  title: string;
  description: string;
}): Metadata {
  const url = absoluteUrl(path, lang);
  // Next.js replaces openGraph as a whole, so the image is repeated per page.
  const images = [
    { url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: SITE_NAME },
  ];
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: lang === "ur" ? "ur_PK" : "en_US",
      url,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Serialise JSON-LD so that no value can close the script tag. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
