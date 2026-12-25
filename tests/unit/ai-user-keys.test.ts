// The orchestrator on a user's own key, with the network replaced. Checks which
// key and which model every request really goes out with.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { orchestrate } from "@/lib/ai/orchestrator";
import type { AiCredentials } from "@/lib/ai/providers";

interface Sent {
  url: string;
  key: string;
  body: {
    model: string;
    temperature?: number;
    reasoning_effort?: string;
    tools?: Array<{ function: { name: string } }>;
    messages: Array<{ role: string; content: unknown }>;
  };
}

let sent: Sent[];
let respond: (req: Sent) => Response | null;

const completion = (message: object) =>
  Response.json({
    id: "1",
    object: "chat.completion",
    created: 0,
    model: "m",
    choices: [{ index: 0, finish_reason: "stop", message }],
    usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
  });

beforeEach(() => {
  sent = [];
  respond = () => null;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init: RequestInit) => {
    const req: Sent = {
      url: String(input),
      key: new Headers(init.headers).get("authorization") ?? "",
      body: JSON.parse(String(init.body)),
    };
    sent.push(req);
    await new Promise((r) => setTimeout(r, Math.random() * 5));
    const custom = respond(req);
    if (custom) return custom;
    const system = String(req.body.messages[0].content);
    if (system.includes("Relevance Guardrail")) {
      return completion({
        role: "assistant",
        content: '{"related": true, "category": "finance", "reason": "ok"}',
      });
    }
    const handoff = req.body.tools?.find((t) => /education/i.test(t.function.name));
    if (handoff) {
      return completion({
        role: "assistant",
        content: null,
        tool_calls: [
          {
            id: "c1",
            type: "function",
            function: { name: handoff.function.name, arguments: "{}" },
          },
        ],
      });
    }
    return completion({ role: "assistant", content: `answer for ${req.key}` });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const ctx = {
  runQuery: async () => {
    throw new Error("no backend");
  },
};
const ask = (credentials: AiCredentials | null, language: "ur" | "en" = "en") =>
  orchestrate(
    {
      userMessage: "inflation kya hai?",
      preferredLanguage: language,
      conversationHistory: [],
    },
    ctx,
    {},
    { credentials },
  );

describe("assistant on the user's own key", () => {
  it("keeps two users' keys apart when their messages overlap", async () => {
    const [a, b] = await Promise.all([
      ask({ provider: "gemini", apiKey: "key-a" }),
      ask({ provider: "groq", apiKey: "key-b" }),
    ]);
    expect(a.content).toBe("answer for Bearer key-a");
    expect(b.content).toBe("answer for Bearer key-b");
    expect(sent).toHaveLength(6); // guardrail, triage, specialist for each
    for (const { url, key } of sent) {
      expect(key).toBe(url.includes("groq.com") ? "Bearer key-b" : "Bearer key-a");
    }
  });

  it("sends OpenAI no temperature and turns reasoning off so handoffs work", async () => {
    await ask({ provider: "openai", apiKey: "k" });
    expect(sent.length).toBeGreaterThan(0);
    for (const { body } of sent) {
      expect(body.temperature).toBeUndefined();
      expect(body.reasoning_effort).toBe("none");
    }
  });

  it("tries the provider's next model when one is rate limited", async () => {
    respond = ({ body }) =>
      body.model === "claude-haiku-5-5" && body.tools
        ? Response.json(
            { error: { message: "busy" } },
            { status: 429, headers: { "x-should-retry": "false" } },
          )
        : null;
    const res = await ask({ provider: "anthropic", apiKey: "k" });
    expect(res.content).toBe("answer for Bearer k");
    expect(sent.at(-1)?.body.model).toBe("claude-sonnet-5-5");
  });

  it("asks for a key, and sends nothing, when the user has none", async () => {
    const res = await ask(null, "ur");
    expect(res.keyProblem).toBe("no_key");
    expect(res.content).toContain("AI کلید");
    expect(sent).toHaveLength(0);
  });

  it("explains a rejected key without repeating the provider's message", async () => {
    respond = () =>
      Response.json(
        { error: { message: "Incorrect API key provided: k-se**ret" } },
        { status: 401 },
      );
    const res = await ask({ provider: "openai", apiKey: "k" });
    expect(res.keyProblem).toBe("key_rejected");
    expect(JSON.stringify(res)).not.toContain("k-se**ret");
  });
});
