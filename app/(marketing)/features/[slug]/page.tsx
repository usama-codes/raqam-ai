import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { MarketingShell } from "@/components/landing/MarketingShell";
import { FeatureIcon } from "@/components/landing/FeatureIcon";
import {
  FEATURES,
  getAdjacentFeatures,
  getFeature,
  parseMarketingLang,
  withLang,
} from "@/lib/marketing/features";
import { absoluteUrl, jsonLd, marketingMetadata, metaDescription } from "@/lib/marketing/seo";
import { cn } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata(
  props: PageProps<"/features/[slug]">,
): Promise<Metadata> {
  const [{ slug }, search] = await Promise.all([props.params, props.searchParams]);
  const f = getFeature(slug);
  if (!f) return {};
  const lang = parseMarketingLang(search.lang);
  return marketingMetadata({
    path: `/features/${slug}`,
    lang,
    title: `${f[lang].title} | Raqam AI`,
    description: metaDescription(f[lang].summary),
  });
}

const COPY = {
  ur: {
    home: "ہوم",
    features: "سہولیات",
    breadcrumb: "آپ یہاں ہیں",
    featureN: "سہولت",
    whatTitle: "یہ کیا کرتا ہے",
    exampleTitle: "ایک مثال",
    exampleNote: "یہ صرف وضاحت کے لیے مثال ہے۔ اصل جواب آپ کے اپنے ڈیٹا سے آتا ہے۔",
    you: "آپ",
    raqam: "رقم",
    howTitle: "استعمال کیسے کریں",
    prev: "پچھلی سہولت",
    next: "اگلی سہولت",
    all: "سب سہولیات دیکھیں",
    ctaTitle: "خود آزما کر دیکھیں",
    ctaBody: "مفت اکاؤنٹ بنائیں اور اپنا پہلا سوال اردو میں پوچھیں۔",
    cta: "مفت اکاؤنٹ بنائیں",
    digits: (n: number) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]),
  },
  en: {
    home: "Home",
    features: "Features",
    breadcrumb: "You are here",
    featureN: "Feature",
    whatTitle: "What it does",
    exampleTitle: "An example",
    exampleNote: "Illustrative only. Real answers come from your own data.",
    you: "You",
    raqam: "Raqam",
    howTitle: "How to use it",
    prev: "Previous feature",
    next: "Next feature",
    all: "See all features",
    ctaTitle: "Try it yourself",
    ctaBody: "Create a free account and ask your first question in Urdu.",
    cta: "Create a free account",
    digits: (n: number) => String(n),
  },
} as const;

export default async function FeaturePage(props: PageProps<"/features/[slug]">) {
  const [{ slug }, search] = await Promise.all([props.params, props.searchParams]);
  const feature = getFeature(slug);
  const adjacent = getAdjacentFeatures(slug);
  if (!feature || !adjacent) notFound();

  const lang = parseMarketingLang(search.lang);
  const c = COPY[lang];
  const ur = lang === "ur";
  const copy = feature[lang];
  const index = FEATURES.indexOf(feature);
  const display = ur
    ? "font-nastaliq font-bold leading-[1.8]"
    : "font-manrope font-extrabold leading-[1.1] tracking-[-0.02em]";

  // In RTL, "previous" sits on the right and points right.
  const PrevIcon = ur ? ArrowRight : ArrowLeft;
  const NextIcon = ur ? ArrowLeft : ArrowRight;

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      [c.home, "/"],
      [c.features, "/features"],
      [copy.title, `/features/${feature.slug}`],
    ].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(path, lang),
    })),
  };

  return (
    <MarketingShell lang={lang} path={`/features/${feature.slug}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }} />
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-[#E7E2D6]">
        <div
          aria-hidden
          className="pointer-events-none absolute -end-24 -top-24 h-[380px] w-[380px] rounded-full opacity-70 blur-2xl"
          style={{ background: feature.tint }}
        />
        <div className="relative mx-auto max-w-[1100px] px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
          <nav aria-label={c.breadcrumb}>
            <ol className="flex flex-wrap items-center gap-2 text-[13px] text-[#6B7A70]">
              <li>
                <Link href={withLang("/", lang)} className="underline-offset-4 hover:text-[#14231B] hover:underline">
                  {c.home}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href={withLang("/features", lang)} className="underline-offset-4 hover:text-[#14231B] hover:underline">
                  {c.features}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-[#14231B]">
                {copy.title}
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid items-center gap-10 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <span
                className="grid h-16 w-16 place-items-center rounded-[20px] shadow-[0_12px_30px_-16px_rgba(11,59,38,0.5)]"
                style={{ background: feature.tint, color: feature.accent }}
              >
                <FeatureIcon name={feature.icon} className="h-8 w-8" />
              </span>
              <span className="text-[13px] font-semibold text-[#0F5132]">
                {c.featureN} {c.digits(index + 1)} / {c.digits(FEATURES.length)}
              </span>
            </div>
            <h1 className={cn("max-w-[20ch] text-[clamp(32px,5.5vw,56px)]", display)}>
              {copy.title}
            </h1>
            <p className="max-w-[58ch] text-[17px] leading-[2] text-[#4C5A52]">{copy.summary}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex min-h-[52px] items-center rounded-[14px] bg-[#0F5132] px-7 text-[16px] font-semibold text-white shadow-[0_14px_36px_-16px_rgba(15,81,50,0.7)] transition-colors hover:bg-[#0B3B26] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
              >
                {c.cta}
              </Link>
              <Link
                href={withLang("/features", lang)}
                className="inline-flex min-h-[52px] items-center text-[15px] font-medium text-[#0F5132] underline-offset-4 hover:underline"
              >
                {c.all}
              </Link>
            </div>
          </div>

          {/* Decorative emblem, wide screens only */}
          <div
            aria-hidden
            className="relative hidden h-[280px] w-[280px] place-items-center rounded-[48px] border border-white/70 shadow-[0_40px_80px_-40px_rgba(11,59,38,0.5)] lg:grid"
            style={{ background: `linear-gradient(145deg, ${feature.tint}, #FFFFFF)` }}
          >
            <span
              className="absolute inset-6 rounded-[36px] border border-dashed opacity-40"
              style={{ borderColor: feature.accent }}
            />
            <span className="grid h-28 w-28 place-items-center rounded-[32px] bg-white shadow-[0_20px_40px_-20px_rgba(11,59,38,0.45)]" style={{ color: feature.accent }}>
              <FeatureIcon name={feature.icon} className="h-14 w-14" />
            </span>
          </div>
          </div>
        </div>
      </section>

      {/* ── What it does + example ── */}
      <section className="mx-auto grid max-w-[1100px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 className={cn("text-[clamp(24px,3.4vw,32px)]", display)}>{c.whatTitle}</h2>
          <ul className="mt-6">
            {copy.points.map((p) => (
              <li key={p} className="flex items-start gap-3 border-b border-[#E7E2D6] py-4 last:border-b-0">
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0F5132] text-white">
                  <Check className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="text-[16px] leading-[1.95]">{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <figure className="self-start overflow-hidden rounded-[22px] border border-[#E7E2D6] bg-white shadow-[0_30px_60px_-40px_rgba(11,59,38,0.45)]">
          <div className="flex items-center gap-2.5 border-b border-[#F1EEE4] px-5 py-3.5">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#0F5132] pb-0.5 font-nastaliq text-[15px] text-[#E8B931]" aria-hidden>
              ر
            </span>
            <span className="text-[14px] font-semibold">{c.exampleTitle}</span>
          </div>
          <div className="flex flex-col gap-4 bg-[#FBF9F4] px-5 py-6">
            <div className="flex flex-col items-end gap-1">
              <span className="text-[12px] text-[#8A9690]">{c.you}</span>
              <p dir="auto" className="max-w-[85%] rounded-[16px] rounded-se-[4px] bg-[#0F5132] px-4 py-2.5 text-[15px] leading-[1.9] text-white">
                {copy.example.user}
              </p>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="text-[12px] text-[#8A9690]">{c.raqam}</span>
              <p
                dir="auto"
                className={cn(
                  "max-w-[90%] rounded-[16px] rounded-ss-[4px] border border-[#E7E2D6] bg-white px-4 py-2.5 text-[15px] text-[#14231B]",
                  ur ? "font-reading" : "leading-[1.8]",
                )}
              >
                {copy.example.raqam}
              </p>
            </div>
          </div>
          <figcaption className="border-t border-[#F1EEE4] px-5 py-3 text-[12.5px] leading-[1.8] text-[#6B7A70]">
            {c.exampleNote}
          </figcaption>
        </figure>
      </section>

      {/* ── How to use ── */}
      <section className="border-y border-[#E7E2D6] bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-16 sm:px-8 sm:py-20">
          <h2 className={cn("text-[clamp(24px,3.4vw,32px)]", display)}>{c.howTitle}</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {copy.steps.map((step, i) => (
              <li key={step} className="flex flex-col gap-4 rounded-[18px] border border-[#E7E2D6] bg-[#FBF9F4] p-5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0F5132] font-manrope text-[15px] font-bold text-[#E8B931]">
                  {c.digits(i + 1)}
                </span>
                <p className="text-[16px] leading-[1.95]">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Previous / next ── */}
      <nav aria-label={c.features} className="mx-auto grid max-w-[1100px] gap-4 px-5 py-14 sm:grid-cols-2 sm:px-8">
        {(
          [
            [adjacent.prev, c.prev, PrevIcon, "prev"],
            [adjacent.next, c.next, NextIcon, "next"],
          ] as const
        ).map(([f, label, Icon, rel]) => (
          <Link
            key={rel}
            href={withLang(`/features/${f.slug}`, lang)}
            rel={rel}
            className={cn(
              "group flex min-h-[88px] items-center gap-4 rounded-[18px] border border-[#E7E2D6] bg-white p-5 outline-none transition-colors hover:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2",
              rel === "next" && "sm:flex-row-reverse sm:text-end",
            )}
          >
            <Icon className="h-5 w-5 shrink-0 text-[#0F5132] transition-transform group-hover:scale-110 motion-reduce:transition-none" aria-hidden />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[12.5px] text-[#6B7A70]">{label}</span>
              <span className="truncate text-[16px] font-semibold leading-[1.8]">{f[lang].title}</span>
            </span>
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px]"
              style={{ background: f.tint, color: f.accent }}
            >
              <FeatureIcon name={f.icon} className="h-5 w-5" />
            </span>
          </Link>
        ))}
      </nav>

      {/* ── CTA ── */}
      <section className="bg-[#0B3B26] text-[#EAF1EB]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-5 px-5 py-16 text-center sm:px-8 sm:py-20">
          <h2 className={cn("text-[clamp(26px,4vw,40px)] text-white", display)}>{c.ctaTitle}</h2>
          <p className="max-w-[44ch] text-[16px] leading-[1.95] text-[#B9CFC1]">{c.ctaBody}</p>
          <Link
            href="/signup"
            className="inline-flex min-h-[52px] items-center rounded-[14px] bg-[#E8B931] px-8 text-[16px] font-semibold text-[#0B3B26] transition-colors hover:bg-[#F2C846] focus-visible:ring-2 focus-visible:ring-[#E8B931] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3B26]"
          >
            {c.cta}
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
