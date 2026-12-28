import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";
import { parseMarketingLang } from "@/lib/marketing/features";
import { jsonLd, marketingMetadata, SITE_NAME, SITE_URL } from "@/lib/marketing/seo";

const META = {
  ur: {
    title: "رقم: اردو میں آپ کا مالی معاون | Raqam AI",
    description:
      "رقم اردو بولنے والا مالی معاون ہے۔ لکھ کر پوچھیں، بول کر پوچھیں یا کال کریں۔ جواب آپ کے اپنے لین دین سے آتا ہے۔",
  },
  en: {
    title: "Raqam AI: a money assistant that speaks Urdu",
    description:
      "Track spending, budgets and goals in Urdu. Type a question, say it, or call. Answers come from your own transactions, and nothing changes until you confirm it.",
  },
} as const;

export async function generateMetadata(props: PageProps<"/">): Promise<Metadata> {
  const lang = parseMarketingLang((await props.searchParams).lang);
  return marketingMetadata({ path: "/", lang, ...META[lang] });
}

// Signed-in visitors are sent to the dashboard in middleware.ts.
export default async function RootPage(props: PageProps<"/">) {
  // ?lang=en keeps English when returning from a feature page.
  const lang = parseMarketingLang((await props.searchParams).lang);
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: SITE_URL,
    description: META[lang].description,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    inLanguage: ["ur", "en"],
    offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(app) }} />
      <Landing initialLang={lang} />
    </>
  );
}
