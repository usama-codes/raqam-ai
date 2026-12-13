// lib/keyboard/shortcuts.ts — Pure keyboard-shortcut resolution.
//
// No DOM or React here so it can be unit tested. The provider in
// components/keyboard/ owns the listener and turns actions into effects.
//
// Letters are matched on `KeyboardEvent.code` (physical key) first, so the
// shortcuts keep working when the OS keyboard layout is Urdu and `key` would
// be "گ" instead of "g".

export type ShortcutAction =
  | { type: "openPalette" }
  | { type: "openHelp" }
  | { type: "navigate"; href: string }
  | { type: "newTransaction" }
  | { type: "focusAssistant" };

/** The second key after "g" → destination. */
export const GO_TARGETS = {
  d: "/dashboard",
  a: "/assistant",
  t: "/transactions",
  b: "/budgets",
  o: "/goals",
  i: "/import",
  s: "/settings",
} as const satisfies Record<string, string>;

export type GoKey = keyof typeof GO_TARGETS;

/** How long a "g" prefix waits for its second key. */
export const SEQUENCE_TIMEOUT_MS = 1200;

export interface KeyLike {
  key: string;
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  repeat?: boolean;
}

export interface ResolveContext {
  /** A "g" was pressed recently and is waiting for its second key */
  pendingG: boolean;
  /** Focus is in a text field / editable region */
  typing: boolean;
  /** Some other modal dialog is open (ours handle their own keys) */
  dialogOpen: boolean;
}

export interface ResolveResult {
  action: ShortcutAction | null;
  /** New value for the "g" prefix state */
  pendingG: boolean;
  /** Whether the listener should preventDefault() */
  preventDefault: boolean;
}

const NONE: ResolveResult = { action: null, pendingG: false, preventDefault: false };

/** Lower-case latin letter for the physical key, or null. */
export function letterOf(e: Pick<KeyLike, "key" | "code">): string | null {
  const m = e.code ? /^Key([A-Z])$/.exec(e.code) : null;
  if (m) return m[1].toLowerCase();
  return /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : null;
}

function isQuestionMark(e: KeyLike): boolean {
  return e.key === "?" || (e.code === "Slash" && e.shiftKey);
}

function isSlash(e: KeyLike): boolean {
  return (e.key === "/" || e.code === "Slash") && !e.shiftKey;
}

export function resolveShortcut(e: KeyLike, ctx: ResolveContext): ResolveResult {
  // Ctrl/⌘+K works everywhere, even while typing, so the palette is always
  // one chord away. (Alt/Shift combos are left to the browser/OS.)
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && letterOf(e) === "k") {
    return { action: { type: "openPalette" }, pendingG: false, preventDefault: true };
  }

  // Everything below is a bare key: never steal from text entry, from other
  // dialogs, from modifier chords, or from auto-repeat.
  if (ctx.typing || ctx.dialogOpen) return NONE;
  if (e.ctrlKey || e.metaKey || e.altKey) return NONE;
  if (e.repeat) return { ...NONE, pendingG: ctx.pendingG };

  if (isQuestionMark(e)) {
    return { action: { type: "openHelp" }, pendingG: false, preventDefault: true };
  }

  const letter = letterOf(e);

  if (ctx.pendingG) {
    if (letter && letter in GO_TARGETS) {
      return {
        action: { type: "navigate", href: GO_TARGETS[letter as GoKey] },
        pendingG: false,
        preventDefault: true,
      };
    }
    // Any other key cancels the sequence (and is not consumed).
    return NONE;
  }

  if (e.shiftKey) return NONE;

  if (letter === "g") return { action: null, pendingG: true, preventDefault: true };
  if (letter === "n") {
    return { action: { type: "newTransaction" }, pendingG: false, preventDefault: true };
  }
  if (isSlash(e)) {
    return { action: { type: "focusAssistant" }, pendingG: false, preventDefault: true };
  }

  return NONE;
}

/** Minimal shape of an element, so this stays DOM-free and testable. */
export interface ElementLike {
  tagName?: string;
  isContentEditable?: boolean;
  getAttribute?: (name: string) => string | null;
  type?: string;
}

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

/** True when key presses on this element are text entry. */
export function isTypingTarget(el: ElementLike | null | undefined): boolean {
  if (!el || !el.tagName) return false;
  const tag = el.tagName.toUpperCase();
  if (el.isContentEditable) return true;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const type = (el.type ?? el.getAttribute?.("type") ?? "text").toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(type);
  }
  const role = el.getAttribute?.("role");
  return role === "textbox" || role === "combobox" || role === "searchbox";
}

/** Case- and diacritic-insensitive substring match for the palette. */
export function normalizeForSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    // Latin combining marks and Arabic-script harakat / small high marks
    .replace(/[̀-ًͯ-ٰٟۖ-ۭ]/g, "")
    .trim();
}

export function matchesQuery(query: string, ...fields: string[]): boolean {
  const q = normalizeForSearch(query);
  if (!q) return true;
  return fields.some((f) => normalizeForSearch(f).includes(q));
}
