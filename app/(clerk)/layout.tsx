import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { RootDocument } from "@/components/RootDocument";
import { rootMetadata } from "@/lib/marketing/seo";

// Sign-in and private pages have nothing to offer a search engine.
export const metadata: Metadata = {
  ...rootMetadata,
  robots: { index: false, follow: true },
};

// Warm-ledger palette for Clerk's own auth widgets. The detailed per-element
// styling lives on the <SignIn> / <SignUp> `appearance.elements` in the auth
// pages; these variables set the baseline so we no longer depend on @clerk/ui's
// `shadcn` theme (which dragged in the entire React-Native / Solana toolchain —
// see AUDIT.md §12.1).
const clerkAppearance = {
  variables: {
    colorPrimary: "#0F5132",
    colorText: "#14231B",
    colorTextSecondary: "#6B7A70",
    colorBackground: "#FFFFFF",
    colorInputBackground: "#FBF9F4",
    colorInputText: "#14231B",
    colorDanger: "#B3261E",
    colorSuccess: "#22B07D",
    borderRadius: "10px",
    // Clerk's forms are in English. In the Nastaliq UI font the spaces between
    // English words almost disappear ("Enteryourusername").
    fontFamily: "var(--font-manrope), system-ui, sans-serif",
  },
  options: {
    // Hides the "Development mode" banner shown while the app uses Clerk test
    // keys. It has no effect with production keys.
    unsafe_disableDevelopmentModeWarnings: true,
  },
} as const;

/**
 * Every page that needs an account. Clerk lives here, not in app/(marketing), so
 * the public pages load without its scripts and its sign-in redirect.
 */
export default function ClerkLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="ur">
      <ClerkProvider appearance={clerkAppearance}>{children}</ClerkProvider>
    </RootDocument>
  );
}
