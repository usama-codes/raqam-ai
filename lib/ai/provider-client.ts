// lib/ai/provider-client.ts — Talks to a provider with one user's key.
//
// A client is built per request and passed down explicitly. Never register one
// with the Agents SDK's global setters: Node actions share a process, so a global
// client would let one user's messages run on another user's key.
//
// Node only (imported from convex/ai.ts).

import OpenAI, { toFile } from "openai";
import { OpenAIChatCompletionsModel } from "@openai/agents";
import type { Model, ModelSettings } from "@openai/agents";
import { PROVIDER_CONFIG, type AiCredentials } from "./providers";

export function createClient({ provider, apiKey }: AiCredentials): OpenAI {
  return new OpenAI({ apiKey, baseURL: PROVIDER_CONFIG[provider].baseURL });
}

export interface AgentModels {
  agents: Model[];
  guardrail: Model;
  settings: ModelSettings;
  guardrailSettings: ModelSettings;
}

export function createAgentModels(credentials: AiCredentials): AgentModels {
  const config = PROVIDER_CONFIG[credentials.provider];
  const client = createClient(credentials);
  const settings: ModelSettings = config.reasoningEffort
    ? { reasoning: { effort: config.reasoningEffort } }
    : {};
  return {
    agents: config.agentModels.map(
      (name) => new OpenAIChatCompletionsModel(client, name),
    ),
    guardrail: new OpenAIChatCompletionsModel(client, config.guardrailModel),
    settings,
    guardrailSettings: config.acceptsTemperature
      ? { ...settings, temperature: 0 }
      : settings,
  };
}

/** Ask a question about a JPEG. Tries each vision model until one answers. */
export async function askAboutImage(
  credentials: AiCredentials,
  prompt: string,
  jpegBase64: string,
): Promise<string> {
  const config = PROVIDER_CONFIG[credentials.provider];
  const client = createClient(credentials);
  let lastError: unknown;
  for (const model of config.visionModels) {
    try {
      const res = await client.chat.completions.create({
        model,
        ...(config.reasoningEffort
          ? { reasoning_effort: config.reasoningEffort }
          : {}),
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: { url: `data:image/jpeg;base64,${jpegBase64}` },
              },
            ],
          },
        ],
      });
      return res.choices[0]?.message?.content ?? "";
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

/** Speech to text for providers with an /audio/transcriptions endpoint. */
export async function transcribeWithProvider(
  credentials: AiCredentials,
  audio: Uint8Array,
  mimeType: string,
): Promise<string> {
  const model = PROVIDER_CONFIG[credentials.provider].transcribeModel;
  if (!model) throw new Error(`${credentials.provider} has no transcription`);
  const extension = mimeType.split("/")[1] || "wav";
  const res = await createClient(credentials).audio.transcriptions.create({
    model,
    file: await toFile(audio, `audio.${extension}`, { type: mimeType }),
  });
  return res.text;
}
