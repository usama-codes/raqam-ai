// lib/marketing/seo.ts — Search and share metadata for the public pages.
import type { Metadata } from "next";
import { withLang, type MarketingLang } from "./features";

export const SITE_URL = "https://raqamai.tech";
export const SITE_NAME = "Raqam AI";

/** Defaults for both root layouts. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Raqam-AI — Urdu AI Financial Literacy & Budgeting Platform",
  description:
    "A financially literate Pakistani friend who understands your finances, explains them in Urdu, helps you make better decisions, and safely performs a small set of useful actions on your behalf.",
  verification: {
    google: [
      "BbzGmDjoAfBa8FzfiFOF1kFP4S4fq3gimJ1A8ijhFZ0",
      "7bM1AXE0vSsjMrESa4Ar_2r-EGM8jPeUtPBVn1SyOxQ",
    ],
    other: {
      "ahrefs-site-verification":
        "e7f9b2e3ab9af3f467c1a8163f95a7e9854ba14c99b4dbb14dc1e70b4fc5a566",
    },
  },
};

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

/** Drop closing sentences until the text fits a search result (about 160 characters). */
export function metaDescription(text: string, max = 160): string {
  const sentences = text.split(/(?<=[.۔])\s+/);
  while (sentences.length > 1 && sentences.join(" ").length > max) sentences.pop();
  return sentences.join(" ");
}

/** Serialise JSON-LD so that no value can close the script tag. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
