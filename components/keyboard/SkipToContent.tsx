"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { SkipLink } from "@/components/keyboard/SkipLink";

/** Skip link for the authenticated app (translated via LanguageProvider). */
export function SkipToContent() {
  const { t } = useLanguage();
  return <SkipLink label={t("keyboard.skipToContent")} />;
}
