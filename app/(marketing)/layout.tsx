import { headers } from "next/headers";
import { RootDocument } from "@/components/RootDocument";
import { parseMarketingLang } from "@/lib/marketing/features";
import { MARKETING_LANG_HEADER } from "@/lib/marketing/routing";
import { rootMetadata } from "@/lib/marketing/seo";

export const metadata = rootMetadata;

/** Public pages. Crawlers read <html lang>, so it has to be right in the HTML. */
export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = (await headers()).get(MARKETING_LANG_HEADER) ?? undefined;
  return <RootDocument lang={parseMarketingLang(lang)}>{children}</RootDocument>;
}
