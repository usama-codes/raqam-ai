import { describe, expect, it } from "vitest";
import {
  isTypingTarget,
  letterOf,
  matchesQuery,
  resolveShortcut,
  type KeyLike,
  type ResolveContext,
} from "@/lib/keyboard/shortcuts";

const key = (k: string, extra: Partial<KeyLike> = {}): KeyLike => ({
  key: k,
  code: /^[a-z]$/i.test(k) ? `Key${k.toUpperCase()}` : undefined,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...extra,
});

const idle: ResolveContext = { pendingG: false, typing: false, dialogOpen: false };

describe("resolveShortcut", () => {
  it("opens the palette with Ctrl+K and ⌘K, even while typing or in a dialog", () => {
    for (const mod of [{ ctrlKey: true }, { metaKey: true }]) {
      const r = resolveShortcut(key("k", mod), { ...idle, typing: true, dialogOpen: true });
      expect(r.action).toEqual({ type: "openPalette" });
      expect(r.preventDefault).toBe(true);
    }
  });

  it("does not treat Ctrl+Shift+K as the palette", () => {
    expect(resolveShortcut(key("K", { ctrlKey: true, shiftKey: true }), idle).action).toBeNull();
  });

  it("opens help with ?", () => {
    expect(resolveShortcut(key("?", { shiftKey: true }), idle).action).toEqual({ type: "openHelp" });
    expect(
      resolveShortcut({ ...key("؟", { shiftKey: true }), code: "Slash" }, idle).action,
    ).toEqual({ type: "openHelp" });
  });

  it("navigates with g-sequences", () => {
    const first = resolveShortcut(key("g"), idle);
    expect(first.action).toBeNull();
    expect(first.pendingG).toBe(true);
    expect(first.preventDefault).toBe(true);

    const cases: Record<string, string> = {
      d: "/dashboard",
      a: "/assistant",
      t: "/transactions",
      b: "/budgets",
      o: "/goals",
      i: "/import",
      s: "/settings",
    };
    for (const [k, href] of Object.entries(cases)) {
      const r = resolveShortcut(key(k), { ...idle, pendingG: true });
      expect(r.action).toEqual({ type: "navigate", href });
      expect(r.pendingG).toBe(false);
    }
  });

  it("cancels a g-sequence on an unknown second key without consuming it", () => {
    const r = resolveShortcut(key("x"), { ...idle, pendingG: true });
    expect(r).toEqual({ action: null, pendingG: false, preventDefault: false });
  });

  it("matches the physical key on a non-latin (Urdu) layout", () => {
    expect(letterOf({ key: "گ", code: "KeyG" })).toBe("g");
    const r = resolveShortcut({ ...key("ن"), code: "KeyN" }, idle);
    expect(r.action).toEqual({ type: "newTransaction" });
  });

  it("maps n and / to their actions", () => {
    expect(resolveShortcut(key("n"), idle).action).toEqual({ type: "newTransaction" });
    expect(resolveShortcut({ ...key("/"), code: "Slash" }, idle).action).toEqual({
      type: "focusAssistant",
    });
  });

  it("ignores bare keys while typing, in other dialogs, with modifiers, or on repeat", () => {
    expect(resolveShortcut(key("n"), { ...idle, typing: true }).action).toBeNull();
    expect(resolveShortcut(key("?", { shiftKey: true }), { ...idle, dialogOpen: true }).action).toBeNull();
    expect(resolveShortcut(key("n", { ctrlKey: true }), idle).action).toBeNull();
    expect(resolveShortcut(key("n", { altKey: true }), idle).action).toBeNull();
    expect(resolveShortcut(key("N", { shiftKey: true }), idle).action).toBeNull();
    expect(resolveShortcut(key("n", { repeat: true }), idle).action).toBeNull();
  });
});

describe("isTypingTarget", () => {
  const el = (tagName: string, attrs: Record<string, string> = {}, editable = false) => ({
    tagName,
    isContentEditable: editable,
    type: attrs.type,
    getAttribute: (n: string) => attrs[n] ?? null,
  });

  it("treats text fields and editable regions as typing", () => {
    expect(isTypingTarget(el("INPUT"))).toBe(true);
    expect(isTypingTarget(el("INPUT", { type: "search" }))).toBe(true);
    expect(isTypingTarget(el("TEXTAREA"))).toBe(true);
    expect(isTypingTarget(el("SELECT"))).toBe(true);
    expect(isTypingTarget(el("DIV", {}, true))).toBe(true);
    expect(isTypingTarget(el("DIV", { role: "combobox" }))).toBe(true);
  });

  it("does not treat buttons, checkboxes or plain elements as typing", () => {
    expect(isTypingTarget(el("INPUT", { type: "checkbox" }))).toBe(false);
    expect(isTypingTarget(el("INPUT", { type: "submit" }))).toBe(false);
    expect(isTypingTarget(el("BUTTON"))).toBe(false);
    expect(isTypingTarget(el("BODY"))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe("matchesQuery", () => {
  it("matches case-insensitively across fields", () => {
    expect(matchesQuery("BUD", "بجٹ", "budgets")).toBe(true);
    expect(matchesQuery("بجٹ", "بجٹ")).toBe(true);
    expect(matchesQuery("xyz", "بجٹ", "budgets")).toBe(false);
  });

  it("ignores Urdu diacritics and treats empty queries as a match", () => {
    expect(matchesQuery("زکوة", "زکوٰة")).toBe(true);
    expect(matchesQuery("   ", "anything")).toBe(true);
  });
});
