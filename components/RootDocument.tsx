import { Analytics } from "@vercel/analytics/next";
import {
  Geist,
  Geist_Mono,
  Manrope,
  Noto_Nastaliq_Urdu,
  Noto_Sans_Arabic,
} from "next/font/google";
import type { MarketingLang } from "@/lib/marketing/features";
import "@/app/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  preload: false, // only a fallback
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// UI font — Noto Sans Arabic (variable). Crisp, dense-friendly, full Urdu coverage.
const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-noto-sans-arabic",
  subsets: ["arabic"],
  display: "swap",
});

// Variable font (200–800): one file instead of five static weights. Listing
// explicit weights also tripped a Turbopack dev font-loader error
// ("next/font/google queries have exactly one entry").
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

// Reading font — Noto Nastaliq Urdu. Used for AI replies + the assistant greeting.
const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-noto-nastaliq-urdu",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

/**
 * The <html> and <body> shared by the two root layouts: app/(marketing), which
 * picks the language per request, and app/(clerk), whose pages stay static.
 */
export function RootDocument({
  lang,
  children,
}: {
  lang: MarketingLang;
  children: React.ReactNode;
}) {
  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansArabic.variable} ${manrope.variable} ${notoNastaliqUrdu.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F4EC] text-[#14231B]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
