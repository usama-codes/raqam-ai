"use client";

import * as React from "react";
import { XIcon } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/components/LanguageProvider";
import { KeySequence, useModKeyLabel } from "@/components/keyboard/Kbd";
import type { TranslationKey } from "@/lib/i18n/ur";

type Row = { keys: string[]; labelKey: TranslationKey };

export function ShortcutsHelpDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLanguage();
  const mod = useModKeyLabel();

  const sections: { titleKey: TranslationKey; rows: Row[]; sequence?: boolean }[] = [
    {
      titleKey: "keyboard.helpGeneral",
      rows: [
        { keys: [mod, "K"], labelKey: "keyboard.paletteTitle" },
        { keys: ["?"], labelKey: "keyboard.actionShortcuts" },
        { keys: ["N"], labelKey: "keyboard.actionNewTransaction" },
        { keys: ["/"], labelKey: "keyboard.actionAskAssistant" },
      ],
    },
    {
      titleKey: "keyboard.helpGoTo",
      sequence: true,
      rows: [
        { keys: ["G", "D"], labelKey: "nav.dashboard" },
        { keys: ["G", "A"], labelKey: "nav.assistant" },
        { keys: ["G", "T"], labelKey: "nav.transactions" },
        { keys: ["G", "B"], labelKey: "nav.budgets" },
        { keys: ["G", "O"], labelKey: "nav.goals" },
        { keys: ["G", "I"], labelKey: "nav.import" },
        { keys: ["G", "S"], labelKey: "nav.settings" },
      ],
    },
    {
      titleKey: "keyboard.helpLists",
      rows: [
        { keys: ["Tab"], labelKey: "keyboard.helpTab" },
        { keys: ["↑", "↓"], labelKey: "keyboard.helpArrows" },
        { keys: ["Enter"], labelKey: "keyboard.helpEnter" },
        { keys: ["Esc"], labelKey: "keyboard.helpEsc" },
      ],
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[85vh] gap-0 overflow-y-auto rounded-2xl border border-[#E7E2D6] bg-white p-0 text-[#14231B] shadow-[0_30px_80px_-24px_rgba(11,59,38,0.45)] ring-0 sm:max-w-[620px]"
      >
        <div className="sticky top-0 z-[1] flex items-start justify-between gap-4 border-b border-[#F1EEE4] bg-white px-6 pb-4 pt-5">
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-[19px] font-bold leading-[1.7]">
              {t("keyboard.helpTitle")}
            </DialogTitle>
            <DialogDescription className="text-[13.5px] leading-[1.9] text-[#6B7A70]">
              {t("keyboard.helpDesc")}
            </DialogDescription>
          </div>
          <DialogClose
            aria-label={t("keyboard.close")}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-[#6B7A70] transition-colors hover:bg-[#F1EEE4] hover:text-[#14231B]"
          >
            <XIcon className="h-5 w-5" aria-hidden />
          </DialogClose>
        </div>

        <div className="grid gap-x-8 gap-y-6 px-6 pb-6 pt-5 sm:grid-cols-2">
          {sections.map((section) => (
            <section
              key={section.titleKey}
              className={section.titleKey === "keyboard.helpGoTo" ? "sm:row-span-2" : undefined}
            >
              <h3 className="mb-2 text-[13px] font-semibold text-[#0F5132]">
                {t(section.titleKey)}
              </h3>
              <dl className="flex flex-col">
                {section.rows.map((row) => (
                  <div
                    key={row.labelKey + row.keys.join()}
                    className="flex min-h-11 items-center justify-between gap-3 border-b border-[#F4F1E8] last:border-b-0"
                  >
                    <dt className="text-[14.5px] leading-[1.8]">{t(row.labelKey)}</dt>
                    <dd className="shrink-0">
                      <KeySequence
                        keys={row.keys}
                        thenLabel={section.sequence ? t("keyboard.then") : undefined}
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
