import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  FEATURES,
  withLang,
  type Feature,
  type MarketingLang,
} from "@/lib/marketing/features";
import { FeatureIcon } from "./FeatureIcon";
import { cn } from "@/lib/utils";

const LABELS = {
  ur: { more: "مزید جانیں", of: "میں سے" },
  en: { more: "Learn more", of: "of" },
} as const;

/** One feature as a linked card. Used by the landing carousel and /features. */
export function FeatureCard({
  feature: f,
  index,
  lang,
  headingLevel: H = "h3",
}: {
  feature: Feature;
  index: number;
  lang: MarketingLang;
  headingLevel?: "h2" | "h3";
}) {
  const copy = f[lang];
  const ur = lang === "ur";
  const total = FEATURES.length;
  const l = LABELS[lang];

  return (
    <Link
      href={withLang(`/features/${f.slug}`, lang)}
      className="group relative flex h-full min-h-[340px] flex-col gap-4 overflow-hidden rounded-[22px] border border-[#E7E2D6] bg-white p-6 outline-none transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#CBD9CF] hover:shadow-[0_24px_48px_-28px_rgba(11,59,38,0.45)] focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EC] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full opacity-60 transition-transform duration-500 group-hover:scale-125 motion-reduce:transition-none"
        style={{ background: f.tint }}
      />
      <div className="relative flex items-start justify-between">
        <span
          className="grid h-12 w-12 place-items-center rounded-[14px]"
          style={{ background: f.tint, color: f.accent }}
        >
          <FeatureIcon name={f.icon} className="h-6 w-6" />
        </span>
        <span
          aria-hidden
          dir="ltr"
          className="font-[var(--font-manrope)] text-[12px] font-semibold tracking-[0.08em] text-[#8A9690]"
        >
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
      <H
        className={cn(
          "relative text-[#14231B]",
          ur
            ? "font-nastaliq text-[21px] font-bold leading-[1.9]"
            : "font-manrope text-[21px] font-extrabold leading-[1.2] tracking-[-0.01em]",
        )}
      >
        {copy.title}
      </H>
      <p className="relative flex-1 text-[15px] leading-[1.95] text-[#4C5A52]">
        {copy.tagline}
      </p>
      <span className="relative inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0F5132]">
        {l.more}
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 rtl:-scale-x-100 motion-reduce:transition-none"
          aria-hidden
        />
      </span>
      <span className="sr-only">{` (${index + 1} ${l.of} ${total})`}</span>
    </Link>
  );
}
