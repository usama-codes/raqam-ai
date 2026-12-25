// @vitest-environment edge-runtime
//
// convex/aiKeys.ts — add, replace, switch and remove, encryption at rest and
// isolation between users.

import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { api, internal } from "@/convex/_generated/api";
import schema, { aiProvider } from "@/convex/schema";
import { AI_PROVIDERS } from "@/lib/ai/providers";
import { decryptKey, keyContext } from "@/lib/ai/key-crypto";
import { modules, seedUser, SUBJECT_A, SUBJECT_B } from "./_helpers";

const SECRET = btoa("0123456789abcdef0123456789abcdef");
const GEMINI = "AIzaSy-gemini-test-key-1111";
const GROQ = "gsk_groq-test-key-22222222";

let status: number;
beforeEach(() => {
  status = 200;
  vi.stubEnv("AI_KEY_ENCRYPTION_SECRET", SECRET);
  vi.stubGlobal("fetch", async () => new Response("{}", { status }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function setup() {
  const t = convexTest(schema, modules);
  await seedUser(t, SUBJECT_A);
  await seedUser(t, SUBJECT_B);
  return {
    t,
    a: t.withIdentity({ subject: SUBJECT_A }),
    b: t.withIdentity({ subject: SUBJECT_B }),
  };
}

test("the schema and the provider list agree", () => {
  expect(aiProvider.members.map((m) => m.value)).toEqual([...AI_PROVIDERS]);
});

describe("saving a key", () => {
  test("stores it encrypted and only ever lists the last four characters", async () => {
    const { t, a } = await setup();
    expect(
      await a.action(api.aiKeysNode.save, { provider: "gemini", apiKey: ` ${GEMINI} ` }),
    ).toEqual({ ok: true });

    const rows = await t.run((ctx) => ctx.db.query("aiKeys").collect());
    expect(JSON.stringify(rows)).not.toContain(GEMINI);
    expect(
      await decryptKey(rows[0], SECRET, keyContext(SUBJECT_A, "gemini")),
    ).toBe(GEMINI);

    const { keys } = await a.query(api.aiKeys.list, {});
    expect(keys).toEqual([
      { id: rows[0]._id, provider: "gemini", lastFour: "1111", isActive: true },
    ]);
    const log = await t.run((ctx) => ctx.db.query("auditLog").collect());
    expect(log.map((l) => l.action)).toEqual(["aiKey.add"]);
    expect(JSON.stringify(log)).not.toContain("1111");
  });

  test("saving the same provider again replaces the key", async () => {
    const { a } = await setup();
    await a.action(api.aiKeysNode.save, { provider: "gemini", apiKey: GEMINI });
    await a.action(api.aiKeysNode.save, {
      provider: "gemini",
      apiKey: "AIzaSy-gemini-test-key-9999",
    });
    const { keys } = await a.query(api.aiKeys.list, {});
    expect(keys.map((k) => k.lastFour)).toEqual(["9999"]);
  });

  test("a key the provider refuses is not stored, and the old one stays", async () => {
    const { a } = await setup();
    await a.action(api.aiKeysNode.save, { provider: "gemini", apiKey: GEMINI });
    status = 401;
    expect(
      await a.action(api.aiKeysNode.save, {
        provider: "gemini",
        apiKey: "AIzaSy-gemini-test-key-0000",
      }),
    ).toEqual({ ok: false, error: "rejected" });
    status = 503;
    expect(
      await a.action(api.aiKeysNode.save, { provider: "groq", apiKey: GROQ }),
    ).toEqual({ ok: false, error: "unreachable" });
    const { keys } = await a.query(api.aiKeys.list, {});
    expect(keys.map((k) => k.lastFour)).toEqual(["1111"]);
  });

  test("nothing is stored when the encryption secret is missing", async () => {
    vi.stubEnv("AI_KEY_ENCRYPTION_SECRET", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { t, a } = await setup();
    expect(
      await a.action(api.aiKeysNode.save, { provider: "gemini", apiKey: GEMINI }),
    ).toEqual({ ok: false, error: "not_configured" });
    expect(await t.run((ctx) => ctx.db.query("aiKeys").collect())).toEqual([]);
  });
});

describe("several keys", () => {
  test("the newest is used, and the user can switch and remove", async () => {
    const { a } = await setup();
    await a.action(api.aiKeysNode.save, { provider: "gemini", apiKey: GEMINI });
    await a.action(api.aiKeysNode.save, { provider: "groq", apiKey: GROQ });
    const active = async () =>
      (await a.query(internal.aiKeys.getActive, {}))?.provider ?? null;
    const idOf = async (provider: string) =>
      (await a.query(api.aiKeys.list, {})).keys.find((k) => k.provider === provider)!.id;

    expect(await active()).toBe("groq");
    await a.mutation(api.aiKeys.setActive, { keyId: await idOf("gemini") });
    expect(await active()).toBe("gemini");
    expect(
      (await a.query(api.aiKeys.list, {})).keys.filter((k) => k.isActive),
    ).toHaveLength(1);

    await a.mutation(api.aiKeys.remove, { keyId: await idOf("gemini") });
    expect(await active()).toBe("groq");
    await a.mutation(api.aiKeys.remove, { keyId: await idOf("groq") });
    expect(await active()).toBeNull();
  });
});

describe("isolation", () => {
  test("another user cannot see, use, switch or remove the key", async () => {
    const { a, b } = await setup();
    await a.action(api.aiKeysNode.save, { provider: "gemini", apiKey: GEMINI });
    const keyId = (await a.query(api.aiKeys.list, {})).keys[0].id;

    expect((await b.query(api.aiKeys.list, {})).keys).toEqual([]);
    expect(await b.query(internal.aiKeys.getActive, {})).toBeNull();
    await expect(b.mutation(api.aiKeys.setActive, { keyId })).rejects.toThrow();
    await expect(b.mutation(api.aiKeys.remove, { keyId })).rejects.toThrow();
    expect((await a.query(api.aiKeys.list, {})).keys).toHaveLength(1);
  });

  test("signed-out callers are turned away", async () => {
    const { t } = await setup();
    await expect(t.query(api.aiKeys.list, {})).rejects.toThrow();
    await expect(
      t.action(api.aiKeysNode.save, { provider: "gemini", apiKey: GEMINI }),
    ).rejects.toThrow();
  });
});
