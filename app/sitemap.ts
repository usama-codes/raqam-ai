import type { MetadataRoute } from "next";
import { FEATURES } from "@/lib/marketing/features";
import { absoluteUrl, languageAlternates } from "@/lib/marketing/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/features", ...FEATURES.map((f) => `/features/${f.slug}`)];
  return paths.flatMap((path) =>
    (["ur", "en"] as const).map((lang) => ({
      url: absoluteUrl(path, lang),
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
