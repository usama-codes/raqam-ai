"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  CornerDownLeft,
  Keyboard,
  Languages,
  LayoutDashboard,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Settings,
  Target,
  Upload,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/components/LanguageProvider";
import { Kbd, KeySequence } from "@/components/keyboard/Kbd";
import { matchesQuery, type ShortcutAction } from "@/lib/keyboard/shortcuts";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/lib/i18n/ur";

interface Command {
  id: string;
  group: "pages" | "actions";
  label: string;
  /** Extra search terms (the other language's label, slugs) */
  keywords: string[];
  icon: LucideIcon;
  hint?: string[];
  perform: () => void;
}

// Labels in both languages are searchable, so "budget" finds بجٹ in Urdu mode.
const PAGE_DEFS: {
  id: string;
  href: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  hint: string[];
  extra: string[];
}[] = [
  { id: "dashboard", href: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard, hint: ["G", "D"], extra: ["dashboard", "home", "گھر"] },
  { id: "assistant", href: "/assistant", labelKey: "nav.assistant", icon: MessageSquare, hint: ["G", "A"], extra: ["assistant", "chat", "چیٹ"] },
  { id: "transactions", href: "/transactions", labelKey: "nav.transactions", icon: ArrowLeftRight, hint: ["G", "T"], extra: ["transactions", "expenses", "خرچ"] },
  { id: "budgets", href: "/budgets", labelKey: "nav.budgets", icon: Wallet, hint: ["G", "B"], extra: ["budgets", "limit"] },
  { id: "goals", href: "/goals", labelKey: "nav.goals", icon: Target, hint: ["G", "O"], extra: ["goals", "savings", "بچت"] },
  { id: "import", href: "/import", labelKey: "nav.import", icon: Upload, hint: ["G", "I"], extra: ["import", "csv", "statement", "bank"] },
  { id: "settings", href: "/settings", labelKey: "nav.settings", icon: Settings, hint: ["G", "S"], extra: ["settings", "preferences"] },
];

export function CommandPalette({
  open,
  onOpenChange,
  onRun,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRun: (action: ShortcutAction) => void;
}) {
  const { t, language, setLanguage } = useLanguage();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLUListElement>(null);
  const listId = React.useId();

  const commands = React.useMemo<Command[]>(() => {
    const close = () => onOpenChange(false);
    const pages: Command[] = PAGE_DEFS.map((p) => ({
      id: p.id,
      group: "pages",
      label: t(p.labelKey),
      keywords: p.extra,
      icon: p.icon,
      hint: p.hint,
      perform: () => {
        close();
        onRun({ type: "navigate", href: p.href });
      },
    }));
    const actions: Command[] = [
      {
        id: "new-transaction",
        group: "actions",
        label: t("keyboard.actionNewTransaction"),
        keywords: ["new transaction", "add expense", "add income", "نیا خرچ"],
        icon: Plus,
        hint: ["N"],
        perform: () => {
          close();
          onRun({ type: "newTransaction" });
        },
      },
      {
        id: "ask",
        group: "actions",
        label: t("keyboard.actionAskAssistant"),
        keywords: ["ask", "question", "سوال"],
        icon: MessageSquare,
        hint: ["/"],
        perform: () => {
          close();
          onRun({ type: "focusAssistant" });
        },
      },
      {
        id: "call",
        group: "actions",
        label: t("keyboard.actionCall"),
        keywords: ["call", "voice", "phone", "کال", "آواز"],
        icon: Phone,
        perform: () => {
          close();
          onRun({ type: "navigate", href: "/assistant?call=1" });
        },
      },
      {
        id: "language",
        group: "actions",
        label: t("keyboard.actionToggleLanguage"),
        keywords: ["language", "urdu", "english", "زبان", "اردو"],
        icon: Languages,
        perform: () => {
          close();
          setLanguage(language === "ur" ? "en" : "ur");
        },
      },
      {
        id: "shortcuts",
        group: "actions",
        label: t("keyboard.actionShortcuts"),
        keywords: ["keyboard", "shortcuts", "help", "شارٹ کٹ"],
        icon: Keyboard,
        hint: ["?"],
        perform: () => onRun({ type: "openHelp" }),
      },
    ];
    return [...pages, ...actions];
  }, [t, language, setLanguage, onOpenChange, onRun]);

  const filtered = React.useMemo(
    () => commands.filter((c) => matchesQuery(query, c.label, ...c.keywords)),
    [commands, query],
  );

  const activeIndex = filtered.length === 0 ? -1 : Math.min(active, filtered.length - 1);
  const activeCommand = activeIndex >= 0 ? filtered[activeIndex] : undefined;

  // Start fresh each time it opens. Opening is driven by the provider
  // (shortcut or button), so react to the prop rather than an event here.
  React.useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery("");
    setActive(0);
  }, [open]);

  // Keep the active option visible.
  React.useEffect(() => {
    if (!activeCommand) return;
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-command-id="${activeCommand.id}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeCommand]);

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const n = filtered.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (n) setActive((activeIndex + 1) % n);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (n) setActive((activeIndex - 1 + n) % n);
    } else if (e.key === "Home" && n) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End" && n) {
      e.preventDefault();
      setActive(n - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      activeCommand?.perform();
    }
  };

  const optionId = (c: Command) => `${listId}-${c.id}`;

  const groups: { key: Command["group"]; title: string }[] = [
    { key: "pages", title: t("keyboard.groupPages") },
    { key: "actions", title: t("keyboard.groupActions") },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[10vh] max-h-[min(560px,80vh)] -translate-y-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl border border-[#E7E2D6] bg-white p-0 text-[#14231B] shadow-[0_30px_80px_-24px_rgba(11,59,38,0.45)] ring-0 sm:max-w-[560px]"
      >
        <DialogTitle className="sr-only">{t("keyboard.paletteTitle")}</DialogTitle>

        <div className="flex items-center gap-3 border-b border-[#F1EEE4] px-4">
          <Search className="h-5 w-5 shrink-0 text-[#6B7A70]" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            dir="auto"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeCommand ? optionId(activeCommand) : undefined}
            aria-label={t("keyboard.paletteTitle")}
            placeholder={t("keyboard.palettePlaceholder")}
            className="min-h-14 w-full bg-transparent text-[16px] placeholder:text-[#9BA79F] focus-visible:outline-none"
          />
          <Kbd className="hidden sm:inline-flex">Esc</Kbd>
        </div>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={t("keyboard.paletteTitle")}
          className="overflow-y-auto overscroll-contain p-2"
        >
          {filtered.length === 0 ? (
            <li role="presentation" className="px-3 py-10 text-center text-[14px] text-[#6B7A70]">
              {t("keyboard.paletteEmpty")}
            </li>
          ) : (
            groups.map(({ key, title }) => {
              const items = filtered.filter((c) => c.group === key);
              if (items.length === 0) return null;
              return (
                <li key={key} role="presentation" className="pb-1">
                  <div
                    role="presentation"
                    className="px-3 pb-1 pt-2 text-[12px] font-medium text-[#8A9690]"
                  >
                    {title}
                  </div>
                  <ul role="group" aria-label={title}>
                    {items.map((c) => {
                      const selected = c === activeCommand;
                      const Icon = c.icon;
                      return (
                        <li
                          key={c.id}
                          id={optionId(c)}
                          data-command-id={c.id}
                          role="option"
                          aria-selected={selected}
                          onMouseMove={() => {
                            const i = filtered.indexOf(c);
                            if (i !== activeIndex) setActive(i);
                          }}
                          onClick={() => c.perform()}
                          className={cn(
                            "flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] px-3 text-[15px] transition-colors",
                            selected ? "bg-[#E6EFE9] text-[#0B3B26]" : "text-[#14231B]",
                          )}
                        >
                          <span
                            className={cn(
                              "grid h-8 w-8 shrink-0 place-items-center rounded-[9px]",
                              selected ? "bg-[#0F5132] text-[#E8B931]" : "bg-[#F1EEE4] text-[#4C5A52]",
                            )}
                          >
                            <Icon className="h-[18px] w-[18px]" aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1 truncate leading-[1.8]">{c.label}</span>
                          {c.hint ? (
                            <span aria-hidden className="hidden sm:inline-flex">
                              <KeySequence keys={c.hint} />
                            </span>
                          ) : null}
                          {selected ? (
                            <CornerDownLeft className="h-4 w-4 shrink-0 text-[#0F5132] rtl:-scale-x-100" aria-hidden />
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })
          )}
        </ul>

        <div
          aria-hidden
          className="hidden items-center gap-4 border-t border-[#F1EEE4] bg-[#FBF9F4] px-4 py-2.5 text-[12px] text-[#6B7A70] sm:flex"
        >
          <span className="inline-flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            {t("keyboard.footerMove")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd>Enter</Kbd>
            {t("keyboard.footerOpen")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd>Esc</Kbd>
            {t("keyboard.footerClose")}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
