"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FEATURES, type MarketingLang } from "@/lib/marketing/features";
import { FeatureCard } from "./FeatureCard";
import { cn } from "@/lib/utils";

const COPY = {
  ur: {
    region: "رقم کی سہولیات",
    prev: "پچھلی سہولیات",
    next: "اگلی سہولیات",
    hint: "تیر والی کیز سے بھی آگے پیچھے جا سکتے ہیں",
  },
  en: {
    region: "Raqam features",
    prev: "Previous features",
    next: "Next features",
    hint: "You can also use the arrow keys to scroll",
  },
} as const;

const toUrduDigits = (n: number) =>
  String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

/**
 * Horizontally scrolling feature cards. Works with touch/trackpad scrolling,
 * the prev/next buttons, Tab (each card is a link and scrolls into view), and
 * arrow / Home / End keys while the track has focus.
 */
export function FeatureCarousel({ lang }: { lang: MarketingLang }) {
  const c = COPY[lang];
  const ur = lang === "ur";
  const trackRef = React.useRef<HTMLUListElement>(null);
  const [state, setState] = React.useState({ atStart: true, atEnd: false, progress: 0 });
  const hintId = React.useId();

  const measure = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    // RTL scrollLeft runs 0 → negative in modern browsers; use magnitude.
    const pos = Math.abs(el.scrollLeft);
    setState({
      atStart: pos <= 4,
      atEnd: pos >= max - 4,
      progress: max > 0 ? Math.min(1, pos / max) : 1,
    });
  }, []);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [measure, lang]);

  const step = () => {
    const el = trackRef.current;
    const card = el?.querySelector<HTMLElement>("[data-feature-card]");
    if (!el || !card) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    // Move by as many whole cards as fit, at least one.
    const per = card.offsetWidth + gap;
    return Math.max(1, Math.floor(el.clientWidth / per) - (el.clientWidth > 700 ? 1 : 0)) * per;
  };

  const behavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  /** Logical direction: +1 = towards later cards, -1 = towards earlier. */
  const scrollByCards = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const physical = ur ? -direction : direction;
    el.scrollBy({ left: physical * step(), behavior: behavior() });
  };

  const scrollToEdge = (edge: "start" | "end") => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const target = edge === "start" ? 0 : ur ? -max : max;
    el.scrollTo({ left: target, behavior: behavior() });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    // Arrow keys follow the screen: ArrowRight always moves the strip right.
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const towardsRight = e.key === "ArrowRight";
      scrollByCards((towardsRight !== ur ? 1 : -1) as 1 | -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      scrollToEdge("start");
    } else if (e.key === "End") {
      e.preventDefault();
      scrollToEdge("end");
    }
  };

  // In RTL "previous" sits on the right and points right.
  const PrevIcon = ur ? ArrowRight : ArrowLeft;
  const NextIcon = ur ? ArrowLeft : ArrowRight;
  const total = FEATURES.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between gap-4 px-5 sm:px-8">
        <p id={hintId} className="text-[13px] text-[#6B7A70]">
          <span className="font-semibold text-[#0F5132]">
            {ur ? toUrduDigits(total) : total}
          </span>
          <span className="hidden sm:inline"> · {c.hint}</span>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            disabled={state.atStart}
            aria-label={c.prev}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#DCD6C8] bg-white text-[#14231B] transition-colors hover:border-[#0F5132] hover:text-[#0F5132] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#DCD6C8] disabled:hover:text-[#14231B]"
          >
            <PrevIcon className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollByCards(1)}
            disabled={state.atEnd}
            aria-label={c.next}
            className="grid h-11 w-11 place-items-center rounded-full bg-[#0F5132] text-[#E8B931] transition-colors hover:bg-[#0B3B26] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <NextIcon className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        role="list"
        aria-label={c.region}
        aria-describedby={hintId}
        className={cn(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-2 outline-none sm:gap-5",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // Align the first card with the 1100px content column, bleed to the edge.
          "ps-[max(1.25rem,calc((100%-1100px)/2+2rem))] scroll-ps-[max(1.25rem,calc((100%-1100px)/2+2rem))]",
          "rounded-[4px] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-inset",
        )}
      >
        {FEATURES.map((f, i) => {
          return (
            <li
              key={f.slug}
              data-feature-card
              className="w-[min(82vw,300px)] shrink-0 snap-start"
            >
              <FeatureCard feature={f} index={i} lang={lang} />
            </li>
          );
        })}
        {/* End spacer: flex containers drop trailing padding in some browsers */}
        <li aria-hidden className="w-1 shrink-0 sm:w-4" />
      </ul>

      <div className="mx-auto w-full max-w-[1100px] px-5 sm:px-8" aria-hidden>
        <div className="h-1 overflow-hidden rounded-full bg-[#EDEAE0]">
          <div
            className="h-full rounded-full bg-[#0F5132] transition-[width] duration-200 motion-reduce:transition-none"
            style={{ width: `${Math.max(8, state.progress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
