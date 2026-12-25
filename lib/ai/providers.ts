// lib/ai/providers.ts — The AI providers a user can bring their own key for.
//
// Pure configuration plus small helpers, safe to import from the browser, from
// Convex's default runtime and from Node actions. Every provider here speaks the
// OpenAI chat-completions format, so one client covers all of them.

import { TEXT_MODELS, GUARDRAIL_MODEL } from "./models";

export const AI_PROVIDERS = [
  "gemini",
  "openai",
  "anthropic",
  "groq",
  "openrouter",
] as const;

export type AiProvider = (typeof AI_PROVIDERS)[number];

export interface AiCredentials {
  provider: AiProvider;
  apiKey: string;
}

interface ProviderConfig {
  name: string;
  /** Where the user creates a key. */
  keyUrl: string;
  baseURL: string;
  /** GET endpoint that answers 200 only for a valid key. */
  checkUrl: string;
  /** Tried in order when a model is rate limited or gone. Must support tools. */
  agentModels: readonly string[];
  guardrailModel: string;
  /** Must accept image input. */
  visionModels: readonly string[];
  /** Model for /audio/transcriptions; null when the provider has none. */
  transcribeModel: string | null;
  /** Extra settings every chat request to this provider needs. */
  reasoningEffort?: "none";
  /** Newer OpenAI and Claude models reject a custom temperature. */
  acceptsTemperature: boolean;
}

// Model IDs checked against each provider's docs in December 2026.
export const PROVIDER_CONFIG: Record<AiProvider, ProviderConfig> = {
  gemini: {
    name: "Google Gemini",
    keyUrl: "https://aistudio.google.com/apikey",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    checkUrl: "https://generativelanguage.googleapis.com/v1beta/openai/models",
    // Each Gemini model has its own free-tier quota. The guardrail's model goes
    // last because every message already spends some of it.
    agentModels: [
      ...TEXT_MODELS.filter((m) => m !== GUARDRAIL_MODEL),
      GUARDRAIL_MODEL,
    ],
    guardrailModel: GUARDRAIL_MODEL,
    visionModels: TEXT_MODELS,
    transcribeModel: null, // uses the generateContent API, see convex/ai.ts
    acceptsTemperature: true,
  },
  openai: {
    name: "OpenAI",
    keyUrl: "https://platform.openai.com/api-keys",
    baseURL: "https://api.openai.com/v1/",
    checkUrl: "https://api.openai.com/v1/models",
    agentModels: ["gpt-6-luna"],
    guardrailModel: "gpt-6-luna",
    visionModels: ["gpt-6-luna"],
    transcribeModel: "gpt-transcribe",
    // Chat Completions allows function calling (our handoffs) only at "none".
    reasoningEffort: "none",
    acceptsTemperature: false,
  },
  anthropic: {
    name: "Anthropic Claude",
    keyUrl: "https://platform.claude.com/settings/keys",
    baseURL: "https://api.anthropic.com/v1/",
    checkUrl: "https://api.anthropic.com/v1/models",
    agentModels: ["claude-haiku-5-5", "claude-sonnet-5-5"],
    guardrailModel: "claude-haiku-5-5",
    visionModels: ["claude-haiku-5-5", "claude-sonnet-5-5"],
    transcribeModel: null,
    acceptsTemperature: false,
  },
  groq: {
    name: "Groq",
    keyUrl: "https://console.groq.com/keys",
    baseURL: "https://api.groq.com/openai/v1/",
    checkUrl: "https://api.groq.com/openai/v1/models",
    agentModels: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"],
    guardrailModel: "openai/gpt-oss-20b",
    visionModels: ["qwen/qwen3.8-27b"],
    transcribeModel: "whisper-large-v3-turbo",
    acceptsTemperature: true,
  },
  openrouter: {
    name: "OpenRouter",
    keyUrl: "https://openrouter.ai/settings/keys",
    baseURL: "https://openrouter.ai/api/v1/",
    // OpenRouter's /models is public, so it would accept any key.
    checkUrl: "https://openrouter.ai/api/v1/key",
    agentModels: ["anthropic/claude-haiku-5.5", "google/gemini-3.6-flash"],
    guardrailModel: "anthropic/claude-haiku-5.5",
    visionModels: ["anthropic/claude-haiku-5.5", "google/gemini-3.6-flash"],
    transcribeModel: null,
    acceptsTemperature: false,
  },
};

// Most specific first: OpenRouter and Claude keys also start with "sk-".
const KEY_PREFIXES: ReadonlyArray<[string, AiProvider]> = [
  ["sk-or-", "openrouter"],
  ["sk-ant-", "anthropic"],
  ["gsk_", "groq"],
  ["AIza", "gemini"],
  ["AQ.", "gemini"],
  ["sk-", "openai"],
];

/** Which provider a pasted key looks like, or null when the prefix is unknown. */
export function detectProvider(key: string): AiProvider | null {
  const trimmed = key.trim();
  return KEY_PREFIXES.find(([prefix]) => trimmed.startsWith(prefix))?.[1] ?? null;
}

/** Cheap shape check before any network call. */
export function isPlausibleKey(key: string): boolean {
  return /^[\x21-\x7e]{16,512}$/.test(key);
}

// ─── Errors the user can act on ─────────────────────────────────────────────────

/** Why a request on the user's key failed. Null: something they cannot fix. */
export type AiKeyProblem = "no_key" | "key_rejected" | "quota";

export function classifyProviderError(err: unknown): AiKeyProblem | null {
  const status = (err as { status?: number } | null)?.status;
  const msg = err instanceof Error ? err.message : String(err);
  // Before the auth check: some providers report an empty balance as 400 or 403.
  if (
    status === 402 ||
    status === 429 ||
    /\b(402|429)\b|RESOURCE_EXHAUSTED|insufficient_quota|credit balance/i.test(msg)
  ) {
    return "quota";
  }
  if (
    status === 401 ||
    status === 403 ||
    /\bHTTP 40[13]\b|valid API key|API_KEY_INVALID|invalid[_ ](x-)?api[_ -]?key/i.test(msg)
  ) {
    return "key_rejected";
  }
  return null;
}

export type KeyCheck = "ok" | "rejected" | "unreachable";

/** Ask the provider whether a key works. Costs nothing: no tokens are used. */
export async function checkProviderKey(
  { provider, apiKey }: AiCredentials,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 10_000,
): Promise<KeyCheck> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    const res = await fetchImpl(PROVIDER_CONFIG[provider].checkUrl, {
      headers:
        provider === "anthropic"
          ? { "x-api-key": apiKey, "anthropic-version": "2023-06-01" }
          : { Authorization: `Bearer ${apiKey}` },
      signal: abort.signal,
    });
    // 429 means the key was recognised and is only busy right now.
    if (res.ok || res.status === 429) return "ok";
    // Gemini answers 400 for a bad key; the others use 401 or 403.
    return [400, 401, 403].includes(res.status) ? "rejected" : "unreachable";
  } catch {
    return "unreachable";
  } finally {
    clearTimeout(timer);
  }
}
