import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Landing } from "@/components/landing/Landing";
import { parseMarketingLang } from "@/lib/marketing/features";

export default async function RootPage(props: PageProps<"/">) {
  const { userId } = await auth();

  // Authenticated — straight to the app.
  if (userId) {
    redirect("/dashboard");
  }

  // Logged out — the product pitch (Phase 15). ?lang=en keeps English when
  // returning from a feature page.
  const { lang } = await props.searchParams;
  return <Landing initialLang={parseMarketingLang(lang)} />;
}
