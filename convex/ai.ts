"use node";

// convex/ai.ts — Node.js Convex action for the AI pipeline.
//
// Runs in the Convex Node runtime ("use node") so the real `openai` client and
// the `@openai/agents` SDK work without shims. Node actions cannot touch
// `ctx.db` directly — all reads/writes go through `ctx.runQuery` / `ctx.runMutation`
// against the queries and mutations in `convex/assistant.ts`.

import { action, type ActionCtx } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import { orchestrate } from "@/lib/ai/orchestrator";
import {
  callGeminiWithFallback,
  TRANSCRIBE_MODELS,
  VISION_MODELS,
} from "@/lib/ai/models";
import {
  base64ToBytes,
  transcribeAudioChain,
  transcribeWithAssemblyAI,
  type TranscribeChainDeps,
} from "@/lib/ai/transcription";
import {
  synthesizeSpeechChain,
  synthesizeWithAzure,
  synthesizeWithGemini,
} from "@/lib/ai/tts";
import { decryptKey, keyContext } from "@/lib/ai/key-crypto";
import {
  classifyProviderError,
  type AiCredentials,
  type AiKeyProblem,
} from "@/lib/ai/providers";
import {
  askAboutImage,
  transcribeWithProvider,
} from "@/lib/ai/provider-client";

/**
 * The key this request runs on: the caller's active key, or null when they have
 * none. The deployment's own Gemini key is used only for users without a key, and
 * only when ALLOW_SHARED_AI_KEY is "true". It never covers for a user key that
 * fails, so nobody's requests move to another account unnoticed.
 */
async function loadCredentials(ctx: ActionCtx): Promise<AiCredentials | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const stored = await ctx.runQuery(internal.aiKeys.getActive, {});
  if (stored) {
    try {
      const apiKey = await decryptKey(
        stored,
        process.env.AI_KEY_ENCRYPTION_SECRET ?? "",
        keyContext(identity.subject, stored.provider),
      );
      return { provider: stored.provider, apiKey };
    } catch (err) {
      // The secret was changed or removed. The user has to add the key again.
      console.error("Could not decrypt a stored AI key:", err);
      return null;
    }
  }

  const shared = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  return shared && process.env.ALLOW_SHARED_AI_KEY === "true"
    ? { provider: "gemini", apiKey: shared }
    : null;
}

/**
 * The main AI pipeline action. Called from the client hook.
 *
 * Flow:
 * 1. Save user message to Convex
 * 2. Fetch conversation history for context
 * 3. Run AI orchestrator (classify intent → build context → generate response)
 * 4. Save assistant response to Convex
 * 5. If action proposed, create pendingAction for confirmation gate
 * 6. Return the response to the client
 */
export const sendMessage = action({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
    inputMode: v.optional(
      v.union(v.literal("text"), v.literal("voice"), v.literal("receipt")),
    ),
  },
  handler: async (ctx, args) => {
    // 1. Save user message
    await ctx.runMutation(api.assistant.saveUserMessage, {
      conversationId: args.conversationId,
      content: args.content,
      inputMode: args.inputMode,
    });

    // 2. Fetch conversation history (last 10 messages)
    const history = await ctx.runQuery(api.assistant.getConversationHistory, {
      conversationId: args.conversationId,
    });

    // 3. Get user's preferred language
    const preferredLanguage = await ctx.runQuery(
      api.assistant.getPreferredLanguage,
      {},
    );

    // 4. Run AI orchestrator on the user's own key
    const credentials = await loadCredentials(ctx);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const apiRef = api as any;
    const result = await orchestrate(
      {
        userMessage: args.content,
        preferredLanguage: preferredLanguage as "ur" | "en",
        conversationHistory: history,
      },
      ctx,
      apiRef,
      { credentials },
    );

    // 5. Save assistant response
    await ctx.runMutation(api.assistant.saveAssistantMessage, {
      conversationId: args.conversationId,
      content: result.content,
      intentType: result.intentType,
    });

    // 6. If action proposed, create pendingAction for the confirmation gate
    if (result.pendingAction && result.pendingAction.userFacingMessage) {
      await ctx.runMutation(apiRef.pendingActions.createPendingAction, {
        conversationId: args.conversationId,
        actionType: result.pendingAction.actionType,
        parameters: result.pendingAction.parameters,
        userFacingMessage: result.pendingAction.userFacingMessage,
      });
    }

    return result;
  },
});

/** Speech to text on the user's own key, for the providers that offer it. */
function ownKeyTranscriber(
  credentials: AiCredentials | null,
  mimeType: string,
): TranscribeChainDeps["transcribeOwnKey"] {
  if (!credentials) return undefined;
  const { provider } = credentials;
  if (provider === "gemini") {
    return {
      provider,
      run: async (audioBase64) => {
        const res = await callGeminiWithFallback(
          credentials.apiKey,
          TRANSCRIBE_MODELS,
          {
            contents: [
              {
                parts: [
                  {
                    text: `Transcribe the following audio recording to text. The speech is in Urdu or English (often mixed). Urdu speech MUST be written in Urdu script (Perso-Arabic, as in اردو). Never use Devanagari or Hindi script, even if the speech sounds like Hindi. English words may stay in English. Return ONLY the transcribed text, nothing else. If the audio is unclear or silent, return an empty string.`,
                  },
                  {
                    inline_data: {
                      mime_type: mimeType,
                      data: audioBase64,
                    },
                  },
                ],
              },
            ],
          },
        );
        return res.text;
      },
    };
  }
  if (provider === "openai" || provider === "groq") {
    return {
      provider,
      run: (audioBase64) =>
        transcribeWithProvider(credentials, base64ToBytes(audioBase64), mimeType),
    };
  }
  return undefined;
}

/**
 * Audio transcription — runs the provider fallback chain defined in
 * `lib/ai/transcription.ts`:  AssemblyAI (model "universal-2") → the
 * user's own key, when it is a Gemini, OpenAI or Groq key.
 * The browser's Web Speech API is the third fallback and lives client-side in
 * `hooks/useVoiceInput.ts`; it takes over when this returns `provider: null`.
 *
 * Returns `{ transcript, provider, error }`. `provider` is "assemblyai" |
 * "gemini" | "openai" | "groq" | null so the UI can show which engine produced the text.
 */
export const transcribeAudio = action({
  args: {
    audioBase64: v.string(),
    mimeType: v.string(),
  },
  handler: async (ctx, args) => {
    const assemblyAiKey = process.env.ASSEMBLYAI_API_KEY;
    const credentials = await loadCredentials(ctx);

    // Gemini rejects codec-qualified MIME types (e.g. "audio/webm;codecs=opus")
    // and WebM entirely. The client normally sends "audio/wav"; strip any
    // parameters as a safety net.
    const mimeType = args.mimeType.split(";")[0].trim() || "audio/wav";

    const result = await transcribeAudioChain(
      { audioBase64: args.audioBase64, mimeType: args.mimeType },
      {
        transcribeAssemblyAI: assemblyAiKey
          ? (audio) =>
              transcribeWithAssemblyAI({ apiKey: assemblyAiKey, audio }).then(
                (r) => r.transcript,
              )
          : undefined,
        transcribeOwnKey: ownKeyTranscriber(credentials, mimeType),
        onProviderError: (provider, err) =>
          console.error(`Audio transcription — ${provider} failed:`, err),
      },
    );

    return result;
  },
});

/**
 * Text-to-speech — the assistant's voice. Runs the provider chain in
 * `lib/ai/tts.ts` (Azure AI Speech neural voices). Returns base64 MP3, or
 * `provider: null` so `hooks/useTextToSpeech.ts` falls back to the browser's
 * speechSynthesis.
 *
 * Unlike transcription, this requires a signed-in caller: synthesis is billed
 * per character, so the endpoint must not be callable anonymously.
 */
export const synthesizeSpeech = action({
  args: {
    text: v.string(),
    preferredLanguage: v.union(v.literal("ur"), v.literal("en")),
    gender: v.optional(v.union(v.literal("female"), v.literal("male"))),
    rate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const apiKey = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;
    const credentials = await loadCredentials(ctx);

    return await synthesizeSpeechChain(
      {
        text: args.text,
        preferredLanguage: args.preferredLanguage,
        gender: args.gender,
        rate: args.rate,
      },
      {
        synthesizeAzure:
          apiKey && region
            ? (ssml) => synthesizeWithAzure({ apiKey, region, ssml })
            : undefined,
        synthesizeGemini:
          credentials?.provider === "gemini"
            ? (text, language, gender) =>
                synthesizeWithGemini({
                  apiKey: credentials.apiKey,
                  text,
                  language,
                  gender,
                })
            : undefined,
        onProviderError: (provider, err) =>
          console.error(`Speech synthesis — ${provider} failed:`, err),
      },
    );
  },
});

const RECEIPT_PROMPT = `Extract data from this receipt image. Return ONLY a JSON object (no markdown, no code fences) with these exact fields:
{
  "merchant": "store/merchant name",
  "amount": "total amount as a number string (e.g. 1500)",
  "date": "date in YYYY-MM-DD format",
  "description": "brief description of items/purchase",
  "categorySuggestion": "suggested category: food, transport, shopping, utilities, entertainment, health, education, or other"
}
If a field cannot be determined, use an empty string. The amount should be the total/grand total. Do NOT include any text outside the JSON object.`;

interface ReceiptResult {
  error: AiKeyProblem | "failed" | "unreadable" | null;
  extracted: {
    merchant: string;
    amount: string;
    date: string;
    description: string;
    categorySuggestion: string;
  } | null;
}

/**
 * Receipt OCR action — reads the fields off a receipt image with a vision
 * model on the user's own key. `error` is a code the dialog translates.
 */
export const processReceipt = action({
  args: {
    imageBase64: v.string(),
  },
  handler: async (ctx, args): Promise<ReceiptResult> => {
    const failed = (error: AiKeyProblem | "failed" | "unreadable") => ({
      error,
      extracted: null,
    });

    try {
      const credentials = await loadCredentials(ctx);
      if (!credentials) return failed("no_key");

      const text =
        credentials.provider === "gemini"
          ? (
              await callGeminiWithFallback(credentials.apiKey, VISION_MODELS, {
                contents: [
                  {
                    parts: [
                      { text: RECEIPT_PROMPT },
                      {
                        inline_data: {
                          mime_type: "image/jpeg",
                          data: args.imageBase64,
                        },
                      },
                    ],
                  },
                ],
              })
            ).text
          : await askAboutImage(credentials, RECEIPT_PROMPT, args.imageBase64);

      // Try to parse the JSON from the response
      let extracted: {
        merchant: string;
        amount: string;
        date: string;
        description: string;
        categorySuggestion: string;
      };

      try {
        const cleaned = text
          .replace(/```json\s*/g, "")
          .replace(/```\s*/g, "")
          .trim();
        extracted = JSON.parse(cleaned);
      } catch {
        console.warn("Failed to parse receipt OCR JSON");
        return failed("unreadable");
      }

      return {
        extracted: {
          merchant: extracted.merchant ?? "",
          amount: extracted.amount ?? "",
          date: extracted.date ?? "",
          description: extracted.description ?? "",
          categorySuggestion: extracted.categorySuggestion ?? "",
        },
        error: null,
      };
    } catch (err) {
      console.error("Receipt OCR error:", err);
      return failed(classifyProviderError(err) ?? "failed");
    }
  },
});
