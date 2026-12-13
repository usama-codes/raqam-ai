"use client";

import * as React from "react";
import type { MarketingLang } from "@/lib/marketing/features";

/**
 * Sync <html lang/dir> for public pages, which sit outside LanguageProvider.
 * The root layout renders lang="ur" dir="rtl"; English pages switch it here so
 * screen readers pick the right voice and the scrollbar side matches.
 */
export function DocumentLang({ lang }: { lang: MarketingLang }) {
  React.useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);
  return null;
}
