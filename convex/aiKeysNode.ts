"use node";

// convex/aiKeysNode.ts — Saves a user's AI key: check it with the provider,
// encrypt it, store it. In the Node runtime because it needs AES-GCM from Web
// Crypto; everything else about keys lives in convex/aiKeys.ts.

import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { checkProviderKey, isPlausibleKey } from "@/lib/ai/providers";
import { encryptKey, keyContext } from "@/lib/ai/key-crypto";
import { aiProvider } from "./schema";

export type SaveKeyResult =
  | { ok: true }
  | { ok: false; error: "rejected" | "unreachable" | "not_configured" };

export const save = action({
  args: { provider: aiProvider, apiKey: v.string() },
  handler: async (ctx, args): Promise<SaveKeyResult> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const secret = process.env.AI_KEY_ENCRYPTION_SECRET;
    if (!secret) {
      console.error("AI_KEY_ENCRYPTION_SECRET is not set. See docs/DEPLOY.md.");
      return { ok: false, error: "not_configured" };
    }

    const apiKey = args.apiKey.trim();
    if (!isPlausibleKey(apiKey)) return { ok: false, error: "rejected" };
    const check = await checkProviderKey({ provider: args.provider, apiKey });
    if (check !== "ok") return { ok: false, error: check };

    const encrypted = await encryptKey(
      apiKey,
      secret,
      keyContext(identity.subject, args.provider),
    );
    await ctx.runMutation(internal.aiKeys.store, {
      provider: args.provider,
      ...encrypted,
      lastFour: apiKey.slice(-4),
    });
    return { ok: true };
  },
});
