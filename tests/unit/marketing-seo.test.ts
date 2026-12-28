import { describe, expect, it } from "vitest";
import sitemap from "../../app/sitemap";
import { isMarketingPath, mayBeSignedIn } from "../../lib/marketing/routing";
import { jsonLd, marketingMetadata, metaDescription } from "../../lib/marketing/seo";

describe("public page routing", () => {
  it("treats only the landing and feature pages as public marketing", () => {
    expect(["/", "/features", "/features/voice"].every(isMarketingPath)).toBe(true);
    expect(["/dashboard", "/login", "/featuresx"].some(isMarketingPath)).toBe(false);
  });

  it("only suspects a session when Clerk recorded a sign-in", () => {
    expect(mayBeSignedIn([])).toBe(false);
    expect(mayBeSignedIn([{ name: "__client_uat", value: "0" }])).toBe(false);
    expect(mayBeSignedIn([{ name: "__client_uat_ab12", value: "1798000000" }])).toBe(true);
  });
});

describe("search metadata", () => {
  it("gives each language its own canonical address", () => {
    const meta = (lang: "ur" | "en") =>
      marketingMetadata({ path: "/features", lang, title: "t", description: "d" }).alternates
        ?.canonical;
    expect(meta("ur")).toBe("https://raqamai.tech/features");
    expect(meta("en")).toBe("https://raqamai.tech/features?lang=en");
  });

  it("lists no address twice in the sitemap", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("cannot close the script tag", () => {
    expect(jsonLd({ a: "</script>" })).not.toContain("</script>");
  });
});

describe("metaDescription", () => {
  it("drops closing sentences that don't fit and keeps short text whole", () => {
    expect(metaDescription("One. Two. Three.", 10)).toBe("One. Two.");
    expect(metaDescription("پہلا جملہ۔ دوسرا جملہ۔", 12)).toBe("پہلا جملہ۔");
    expect(metaDescription("Short.")).toBe("Short.");
  });
});
