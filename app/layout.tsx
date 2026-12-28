import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import {
  Geist,
  Geist_Mono,
  Manrope,
  Noto_Nastaliq_Urdu,
  Noto_Sans_Arabic,
} from "next/font/google";
import { SITE_URL } from "@/lib/marketing/seo";
import "./globals.css";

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Raqam-AI — Urdu AI Financial Literacy & Budgeting Platform",
  description:
    "A financially literate Pakistani friend who understands your finances, explains them in Urdu, helps you make better decisions, and safely performs a small set of useful actions on your behalf.",
  verification: {
    google: [
      "BbzGmDjoAfBa8FzfiFOF1kFP4S4fq3gimJ1A8ijhFZ0",
      "7bM1AXE0vSsjMrESa4Ar_2r-EGM8jPeUtPBVn1SyOxQ",
    ],
    other: {
      "ahrefs-site-verification":
        "e7f9b2e3ab9af3f467c1a8163f95a7e9854ba14c99b4dbb14dc1e70b4fc5a566",
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ur"
      dir="rtl"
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
