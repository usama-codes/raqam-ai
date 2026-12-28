import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/components/landing/MarketingShell";
import { FeatureCard } from "@/components/landing/FeatureCard";
import { FEATURES, parseMarketingLang } from "@/lib/marketing/features";
import { marketingMetadata } from "@/lib/marketing/seo";

const META = {
  ur: {
    title: "سب سہولیات | Raqam AI",
    description:
      "رقم کی ہر سہولت ایک جگہ: اردو میں مالی گفتگو، آواز اور کال، رسیدیں، بجٹ، اہداف اور الرٹس۔ دیکھیں ہر سہولت کیا کرتی ہے اور کیسے استعمال ہوتی ہے۔",
  },
  en: {
    title: "Features | Raqam AI",
    description:
      "Everything Raqam does: Urdu money chat, voice and calls, receipts, statement import, budgets, goals, alerts and more.",
  },
} as const;

export async function generateMetadata(props: PageProps<"/features">): Promise<Metadata> {
  const lang = parseMarketingLang((await props.searchParams).lang);
  return marketingMetadata({ path: "/features", lang, ...META[lang] });
}

const COPY = {
  ur: {
    eyebrow: "سب سہولیات",
    title: "رقم کی ہر سہولت، ایک جگہ",
    body: "رقم ایک ہی معاون ہے جو آپ کے پیسوں سے جڑے کئی کام کرتا ہے۔ تفصیل، مثال اور استعمال کا طریقہ دیکھنے کے لیے کسی بھی سہولت کو کھولیں۔",
    cta: "مفت اکاؤنٹ بنائیں",
    ctaNote: "ایک منٹ میں شروع کریں، کریڈٹ کارڈ کی ضرورت نہیں",
  },
  en: {
    eyebrow: "All features",
    title: "Every Raqam feature, in one place",
    body: "Raqam is one assistant that handles many money jobs. Open any feature for details, an example and how to use it.",
    cta: "Create a free account",
    ctaNote: "Start in a minute, no credit card needed",
  },
} as const;

export default async function FeaturesPage(props: PageProps<"/features">) {
  const lang = parseMarketingLang((await props.searchParams).lang);
  const c = COPY[lang];
  const ur = lang === "ur";

  return (
    <MarketingShell lang={lang} path="/features">
      <section className="mx-auto max-w-[1100px] px-5 pb-10 pt-14 sm:px-8 sm:pt-20">
        <span className="w-fit rounded-full bg-[#E6EFE9] px-3 py-1 text-[13px] font-semibold text-[#0F5132]">
          {c.eyebrow}
        </span>
        <h1
          className={
            ur
              ? "mt-4 max-w-[18ch] font-nastaliq text-[clamp(30px,5vw,48px)] font-bold leading-[1.8]"
              : "mt-4 max-w-[20ch] font-manrope text-[clamp(32px,5vw,52px)] font-extrabold leading-[1.08] tracking-[-0.03em]"
          }
        >
          {c.title}
        </h1>
        <p className="mt-4 max-w-[60ch] text-[16.5px] leading-[2] text-[#4C5A52]">{c.body}</p>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 pb-20 sm:px-8">
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <li key={f.slug}>
              <FeatureCard feature={f} index={i} lang={lang} headingLevel="h2" />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-[#0B3B26] text-[#EAF1EB]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-start gap-5 px-5 py-16 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="text-[15px] leading-[1.9] text-[#B9CFC1]">{c.ctaNote}</p>
          <Link
            href="/signup"
            className="inline-flex min-h-[52px] shrink-0 items-center rounded-[14px] bg-[#E8B931] px-7 text-[16px] font-semibold text-[#0B3B26] transition-colors hover:bg-[#F2C846] focus-visible:ring-2 focus-visible:ring-[#E8B931] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3B26]"
          >
            {c.cta}
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
