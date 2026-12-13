import { describe, expect, it } from "vitest";
import {
  FEATURES,
  getAdjacentFeatures,
  getFeature,
  parseMarketingLang,
  withLang,
} from "@/lib/marketing/features";

describe("feature catalogue", () => {
  it("has at least 10 features with unique, URL-safe slugs", () => {
    expect(FEATURES.length).toBeGreaterThanOrEqual(10);
    const slugs = FEATURES.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it("has complete copy in both languages", () => {
    for (const f of FEATURES) {
      for (const lang of ["ur", "en"] as const) {
        const c = f[lang];
        expect(c.title, `${f.slug}.${lang}.title`).not.toBe("");
        expect(c.tagline).not.toBe("");
        expect(c.summary).not.toBe("");
        expect(c.points.length).toBeGreaterThanOrEqual(3);
        expect(c.steps.length).toBeGreaterThanOrEqual(3);
        expect(c.example.user).not.toBe("");
        expect(c.example.raqam).not.toBe("");
      }
      // Same structure in both languages so the pages line up.
      expect(f.ur.points.length).toBe(f.en.points.length);
      expect(f.ur.steps.length).toBe(f.en.steps.length);
    }
  });

  it("looks features up and wraps prev/next", () => {
    expect(getFeature(FEATURES[0].slug)).toBe(FEATURES[0]);
    expect(getFeature("nope")).toBeUndefined();
    const first = getAdjacentFeatures(FEATURES[0].slug)!;
    expect(first.prev).toBe(FEATURES[FEATURES.length - 1]);
    expect(first.next).toBe(FEATURES[1]);
    expect(getAdjacentFeatures("nope")).toBeNull();
  });
});

describe("language helpers", () => {
  it("defaults to Urdu", () => {
    expect(parseMarketingLang(undefined)).toBe("ur");
    expect(parseMarketingLang("fr")).toBe("ur");
    expect(parseMarketingLang(["en"])).toBe("ur");
    expect(parseMarketingLang("en")).toBe("en");
  });

  it("adds ?lang=en only for English, keeping query and hash intact", () => {
    expect(withLang("/features", "ur")).toBe("/features");
    expect(withLang("/features", "en")).toBe("/features?lang=en");
    expect(withLang("/?x=1", "en")).toBe("/?x=1&lang=en");
    expect(withLang("/#features", "en")).toBe("/?lang=en#features");
  });
});
