import Link from "next/link";
import { withLang, type MarketingLang } from "@/lib/marketing/features";
import { SkipLink } from "@/components/keyboard/SkipLink";
import { DocumentLang } from "./DocumentLang";

const COPY = {
  ur: {
    brand: "رقم",
    features: "سہولیات",
    signIn: "لاگ اِن",
    cta: "مفت اکاؤنٹ",
    toggle: "English",
    skip: "مواد پر جائیں",
    footer: "رقم، اردو میں آپ کا مالی معاون",
    home: "ہوم",
    nav: "مرکزی",
  },
  en: {
    brand: "Raqam",
    features: "Features",
    signIn: "Sign in",
    cta: "Free account",
    toggle: "اردو",
    skip: "Skip to content",
    footer: "Raqam, your money assistant in Urdu",
    home: "Home",
    nav: "Main",
  },
} as const;

/**
 * Header + footer for public marketing pages other than the landing hero.
 * Server component: the language toggle is a plain link to the same path
 * with/without ?lang=en, so it works without JavaScript.
 */
export function MarketingShell({
  lang,
  path,
  children,
}: {
  lang: MarketingLang;
  /** Current pathname, for the language toggle */
  path: string;
  children: React.ReactNode;
}) {
  const c = COPY[lang];
  const ur = lang === "ur";
  const other: MarketingLang = ur ? "en" : "ur";

  return (
    <div dir={ur ? "rtl" : "ltr"} lang={lang} className="flex min-h-screen flex-col bg-[#F7F4EC] text-[#14231B]">
      <DocumentLang lang={lang} />
      <SkipLink label={c.skip} />

      <header className="sticky top-0 z-40 border-b border-[#E7E2D6]/80 bg-[#F7F4EC]/90 backdrop-blur-md">
        <nav
          aria-label={c.nav}
          className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-5 py-3 sm:px-8"
        >
          <Link
            href={withLang("/", lang)}
            className="flex items-center gap-2.5 rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
            aria-label={`${c.brand} · ${c.home}`}
          >
            <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#0F5132] pb-1 font-nastaliq text-[19px] font-bold text-[#E8B931]">
              ر
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-nastaliq text-[20px] font-bold leading-[1.6]">رقم</span>
              <span className="mt-2 font-manrope text-[10px] tracking-[.2em] text-[#6B7A70]">
                RAQAM AI
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href={withLang("/features", lang)}
              className="hidden min-h-11 items-center rounded-full px-3.5 text-[14px] text-[#4C5A52] transition-colors hover:bg-[#EDEAE0] hover:text-[#14231B] md:inline-flex"
            >
              {c.features}
            </Link>
            <Link
              href={withLang(path, other)}
              hrefLang={other}
              lang={other}
              className="inline-flex min-h-11 items-center rounded-full px-3.5 text-[14px] text-[#4C5A52] transition-colors hover:bg-[#EDEAE0] hover:text-[#14231B]"
            >
              {c.toggle}
            </Link>
            <Link
              href="/login"
              className="hidden min-h-11 items-center rounded-full px-3.5 text-[14px] text-[#4C5A52] transition-colors hover:bg-[#EDEAE0] hover:text-[#14231B] sm:inline-flex"
            >
              {c.signIn}
            </Link>
            <Link
              href="/signup"
              className="inline-flex min-h-11 items-center rounded-full bg-[#0F5132] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#0B3B26]"
            >
              {c.cta}
            </Link>
          </div>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <footer className="border-t border-[#E7E2D6]">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-5 py-8 sm:px-8">
          <p className="text-[13px] text-[#8A9690]">{c.footer}</p>
          <div className="flex items-center gap-5 text-[13px] text-[#4C5A52]">
            <Link href={withLang("/features", lang)} className="underline-offset-4 hover:underline">
              {c.features}
            </Link>
            <Link href="/login" className="underline-offset-4 hover:underline">
              {c.signIn}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
