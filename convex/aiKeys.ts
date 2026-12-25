// convex/aiKeys.ts — The AI provider keys users bring themselves.
//
// A user can store one key per provider; exactly one is active and pays for
// their assistant, receipt and transcription requests. Keys are checked with the
// provider before they are saved, stored encrypted (lib/ai/key-crypto.ts), and
// never sent back to the browser: the client only sees the last four characters.

import {
  internalMutation,
  internalQuery,
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./auth";
import { logAudit } from "./auditLog";
import type { Doc, Id } from "./_generated/dataModel";
import { aiProvider } from "./schema";

async function keysOf(
  ctx: Pick<QueryCtx, "db">,
  userId: Id<"users">,
): Promise<Doc<"aiKeys">[]> {
  return await ctx.db
    .query("aiKeys")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .collect();
}

async function activate(
  ctx: MutationCtx,
  keys: Doc<"aiKeys">[],
  activeId: Id<"aiKeys">,
): Promise<void> {
  for (const key of keys) {
    const isActive = key._id === activeId;
    if (key.isActive !== isActive) await ctx.db.patch(key._id, { isActive });
  }
}

// ─── Read ───────────────────────────────────────────────────────────────────────

/** The caller's keys, without the keys themselves. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const keys = await keysOf(ctx, user._id);
    return {
      keys: keys.map((k) => ({
        id: k._id,
        provider: k.provider,
        lastFour: k.lastFour,
        isActive: k.isActive,
      })),
      /** The site owner pays for users who have no key of their own. */
      hasSharedKey: process.env.ALLOW_SHARED_AI_KEY === "true",
    };
  },
});

/** The caller's active key, still encrypted. For convex/ai.ts only. */
export const getActive = internalQuery({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const active = (await keysOf(ctx, user._id)).find((k) => k.isActive);
    if (!active) return null;
    const { provider, ciphertext, iv } = active;
    return { provider, ciphertext, iv };
  },
});

// ─── Add or replace ─────────────────────────────────────────────────────────────

// The public `save` action is in convex/aiKeysNode.ts; it checks and encrypts the
// key, then calls this.

/** Replaces the caller's key for that provider and makes it the active one. */
export const store = internalMutation({
  args: {
    provider: aiProvider,
    ciphertext: v.string(),
    iv: v.string(),
    lastFour: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const keys = await keysOf(ctx, user._id);
    const existing = keys.find((k) => k.provider === args.provider);
    const fields = { ...args, isActive: true, updatedAt: Date.now() };

    let id: Id<"aiKeys">;
    if (existing) {
      id = existing._id;
      await ctx.db.patch(id, fields);
    } else {
      id = await ctx.db.insert("aiKeys", { userId: user._id, ...fields });
    }
    await activate(ctx, keys.filter((k) => k._id !== id), id);
    await logAudit(ctx, {
      userId: user._id,
      action: existing ? "aiKey.replace" : "aiKey.add",
      entityType: "aiKey",
      entityId: id,
      metadata: JSON.stringify({ provider: args.provider }),
      source: "user",
    });
  },
});

// ─── Switch and remove ──────────────────────────────────────────────────────────

export const setActive = mutation({
  args: { keyId: v.id("aiKeys") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const keys = await keysOf(ctx, user._id);
    if (!keys.some((k) => k._id === args.keyId)) throw new Error("Key not found");
    await activate(ctx, keys, args.keyId);
  },
});

/** Deletes a key. If it was the active one, the newest remaining key takes over. */
export const remove = mutation({
  args: { keyId: v.id("aiKeys") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const keys = await keysOf(ctx, user._id);
    const key = keys.find((k) => k._id === args.keyId);
    if (!key) throw new Error("Key not found");

    await ctx.db.delete(key._id);
    const rest = keys
      .filter((k) => k._id !== key._id)
      .sort((a, b) => b.updatedAt - a.updatedAt);
    if (key.isActive && rest[0]) await activate(ctx, rest, rest[0]._id);
    await logAudit(ctx, {
      userId: user._id,
      action: "aiKey.remove",
      entityType: "aiKey",
      entityId: key._id,
      metadata: JSON.stringify({ provider: key.provider }),
      source: "user",
    });
  },
});
