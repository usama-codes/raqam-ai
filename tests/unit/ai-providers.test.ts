import { describe, expect, it, vi } from "vitest";
import {
  AI_PROVIDERS,
  checkProviderKey,
  classifyProviderError,
  detectProvider,
  isPlausibleKey,
} from "@/lib/ai/providers";
import { decryptKey, encryptKey, keyContext } from "@/lib/ai/key-crypto";

const SECRET = btoa("0123456789abcdef0123456789abcdef");
const httpError = (status: number, message = "x") =>
  Object.assign(new Error(message), { status });

describe("detectProvider", () => {
  it("tells apart the providers whose keys start alike", () => {
    expect(detectProvider("sk-or-v1-abc")).toBe("openrouter");
    expect(detectProvider("sk-ant-api03-abc")).toBe("anthropic");
    expect(detectProvider("sk-proj-abc")).toBe("openai");
    expect(detectProvider("  gsk_abc")).toBe("groq");
    expect(detectProvider("AIzaSyabc")).toBe("gemini");
    expect(detectProvider("something-else")).toBeNull();
  });
});

describe("isPlausibleKey", () => {
  it("rejects short, spaced and non-ASCII input", () => {
    expect(isPlausibleKey("AIzaSy0123456789abcdef")).toBe(true);
    expect(isPlausibleKey("short")).toBe(false);
    expect(isPlausibleKey("AIzaSy0123 456789abcdef")).toBe(false);
    expect(isPlausibleKey("کلید".repeat(10))).toBe(false);
  });
});

describe("checkProviderKey", () => {
  const reply = (status: number) =>
    vi.fn(async () => new Response("{}", { status })) as unknown as typeof fetch;

  it("never puts the key in the URL, for any provider", async () => {
    for (const provider of AI_PROVIDERS) {
      const fetchImpl = vi.fn(async () => new Response("{}"));
      await checkProviderKey(
        { provider, apiKey: "secret-key" },
        fetchImpl as unknown as typeof fetch,
      );
      const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).not.toContain("secret-key");
      expect(JSON.stringify(init.headers)).toContain("secret-key");
    }
  });

  it.each([
    [200, "ok"],
    [429, "ok"],
    [400, "rejected"], // Gemini's answer to a bad key
    [401, "rejected"],
    [500, "unreachable"],
  ] as const)("maps HTTP %i to %s", async (status, expected) => {
    const creds = { provider: "gemini", apiKey: "k" } as const;
    expect(await checkProviderKey(creds, reply(status))).toBe(expected);
  });

  it("reports a network failure as unreachable, not as a bad key", async () => {
    const down = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    expect(await checkProviderKey({ provider: "groq", apiKey: "k" }, down)).toBe(
      "unreachable",
    );
  });
});

describe("classifyProviderError", () => {
  it("separates bad keys, limits and everything else", () => {
    expect(classifyProviderError(httpError(401))).toBe("key_rejected");
    expect(
      classifyProviderError(httpError(400, "Please pass a valid API key")),
    ).toBe("key_rejected");
    expect(classifyProviderError(httpError(429))).toBe("quota");
    expect(
      classifyProviderError(httpError(400, "Your credit balance is too low")),
    ).toBe("quota");
    expect(classifyProviderError(httpError(500))).toBeNull();
    expect(classifyProviderError(httpError(400, "bad request"))).toBeNull();
  });
});

describe("key encryption", () => {
  const context = keyContext("user-a", "gemini");

  it("round-trips and never repeats a ciphertext", async () => {
    const one = await encryptKey("my-key", SECRET, context);
    const two = await encryptKey("my-key", SECRET, context);
    expect(one.ciphertext).not.toBe(two.ciphertext);
    expect(await decryptKey(one, SECRET, context)).toBe("my-key");
  });

  it("cannot be read as another user, or with another secret", async () => {
    const stored = await encryptKey("my-key", SECRET, context);
    await expect(
      decryptKey(stored, SECRET, keyContext("user-b", "gemini")),
    ).rejects.toThrow();
    await expect(
      decryptKey(stored, btoa("x".repeat(32)), context),
    ).rejects.toThrow();
  });

  it("refuses a secret of the wrong length", async () => {
    await expect(encryptKey("k", btoa("short"), context)).rejects.toThrow(
      /32 bytes/,
    );
  });
});
