"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  isTypingTarget,
  resolveShortcut,
  SEQUENCE_TIMEOUT_MS,
  type ShortcutAction,
} from "@/lib/keyboard/shortcuts";
import { CommandPalette } from "@/components/keyboard/CommandPalette";
import { ShortcutsHelpDialog } from "@/components/keyboard/ShortcutsHelpDialog";

/** Window event a page with its own transaction form listens for. */
export const NEW_TRANSACTION_EVENT = "raqam:new-transaction";

/** Pages that render <TransactionFormDialog> and listen for the event. */
const PAGES_WITH_TRANSACTION_FORM = ["/dashboard", "/transactions"];

/** Selector for the assistant's message box (set on ChatComposer). */
const COMPOSER_SELECTOR = "[data-chat-composer]";

interface KeyboardContextValue {
  openPalette: () => void;
  openHelp: () => void;
  run: (action: ShortcutAction) => void;
}

const KeyboardContext = React.createContext<KeyboardContextValue | null>(null);

export function useKeyboardShortcuts(): KeyboardContextValue {
  const ctx = React.useContext(KeyboardContext);
  if (!ctx) {
    throw new Error(
      "useKeyboardShortcuts must be used within KeyboardShortcutsProvider",
    );
  }
  return ctx;
}

/**
 * Subscribe to the "new transaction" shortcut. Also fires once on mount when
 * the page was opened with ?new=1 (the shortcut used from another page), and
 * strips the param so a refresh doesn't reopen the form.
 */
export function useNewTransactionShortcut(handler: () => void) {
  const handlerRef = React.useRef(handler);
  React.useEffect(() => {
    handlerRef.current = handler;
  });

  React.useEffect(() => {
    const listener = () => handlerRef.current();
    window.addEventListener(NEW_TRANSACTION_EVENT, listener);

    const url = new URL(window.location.href);
    if (url.searchParams.get("new") === "1") {
      url.searchParams.delete("new");
      window.history.replaceState(window.history.state, "", url.toString());
      handlerRef.current();
    }

    return () => window.removeEventListener(NEW_TRANSACTION_EVENT, listener);
  }, []);
}

function anyDialogOpen(): boolean {
  return !!document.querySelector('[role="dialog"], [role="alertdialog"]');
}

function focusComposer(): boolean {
  const el = document.querySelector<HTMLElement>(COMPOSER_SELECTOR);
  if (!el) return false;
  el.focus();
  return true;
}

export function KeyboardShortcutsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);

  const pendingG = React.useRef(false);
  const pendingTimer = React.useRef<number | null>(null);
  const focusAfterNav = React.useRef(false);

  const run = React.useCallback(
    (action: ShortcutAction) => {
      switch (action.type) {
        case "openPalette":
          setHelpOpen(false);
          setPaletteOpen(true);
          return;
        case "openHelp":
          setPaletteOpen(false);
          setHelpOpen(true);
          return;
        case "navigate":
          router.push(action.href);
          return;
        case "newTransaction":
          if (
            PAGES_WITH_TRANSACTION_FORM.some(
              (p) => pathname === p || pathname.startsWith(`${p}/`),
            )
          ) {
            window.dispatchEvent(new Event(NEW_TRANSACTION_EVENT));
          } else {
            router.push("/transactions?new=1");
          }
          return;
        case "focusAssistant":
          if (pathname === "/assistant" && focusComposer()) return;
          focusAfterNav.current = true;
          router.push("/assistant");
          return;
      }
    },
    [pathname, router],
  );

  // After navigating to the assistant via "/", focus the composer once it
  // has mounted (the page streams in, so poll briefly).
  React.useEffect(() => {
    if (pathname !== "/assistant" || !focusAfterNav.current) return;
    let frame = 0;
    const started = performance.now();
    const tick = () => {
      if (focusComposer() || performance.now() - started > 8000) {
        focusAfterNav.current = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  React.useEffect(() => {
    const clearPending = () => {
      pendingG.current = false;
      if (pendingTimer.current !== null) {
        window.clearTimeout(pendingTimer.current);
        pendingTimer.current = null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;

      const result = resolveShortcut(e, {
        pendingG: pendingG.current,
        typing: isTypingTarget(e.target as Element | null),
        dialogOpen: anyDialogOpen(),
      });

      clearPending();
      if (result.pendingG) {
        pendingG.current = true;
        pendingTimer.current = window.setTimeout(clearPending, SEQUENCE_TIMEOUT_MS);
      }
      if (result.preventDefault) e.preventDefault();
      if (result.action) run(result.action);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearPending();
    };
  }, [run]);

  const value = React.useMemo<KeyboardContextValue>(
    () => ({
      openPalette: () => run({ type: "openPalette" }),
      openHelp: () => run({ type: "openHelp" }),
      run,
    }),
    [run],
  );

  return (
    <KeyboardContext.Provider value={value}>
      {children}
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onRun={run} />
      <ShortcutsHelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </KeyboardContext.Provider>
  );
}
