"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/hooks/useAssistant";

// ─── Types ──────────────────────────────────────────────────────────────────────

interface ChatHistoryPanelProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  onNewChat: () => void;
  onSwitch: (id: string) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

// ─── Date grouping helpers ───────────────────────────────────────────────────────

type DateGroup = "today" | "yesterday" | "earlier";

function getDateGroup(timestamp: number): DateGroup {
  const now = new Date();

  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();

  const yesterdayStart = todayStart - 86_400_000;

  if (timestamp >= todayStart) return "today";
  if (timestamp >= yesterdayStart) return "yesterday";
  return "earlier";
}

function groupConversations(conversations: Conversation[]): {
  today: Conversation[];
  yesterday: Conversation[];
  earlier: Conversation[];
} {
  const groups = {
    today: [] as Conversation[],
    yesterday: [] as Conversation[],
    earlier: [] as Conversation[],
  };
  for (const c of conversations) {
    groups[getDateGroup(c.updatedAt)].push(c);
  }
  return groups;
}

// ─── Component ──────────────────────────────────────────────────────────────────

export function ChatHistoryPanel({
  conversations,
  currentConversationId,
  onNewChat,
  onSwitch,
  onDelete,
  disabled,
}: ChatHistoryPanelProps) {
  const { t, dir } = useLanguage();
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const groups = React.useMemo(
    () => groupConversations(conversations),
    [conversations],
  );

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  const sectionLabels: Record<DateGroup, string> = {
    today: t("assistant.today"),
    yesterday: t("assistant.yesterday"),
    earlier: t("assistant.earlier"),
  };

  const sectionOrder: DateGroup[] = ["today", "yesterday", "earlier"];
  const hasAny = conversations.length > 0;

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pb-2 pt-3">
        <button
          type="button"
          onClick={onNewChat}
          disabled={disabled}
          className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] bg-[#0F5132] px-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#14231B] disabled:opacity-50"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          {t("assistant.newChat")}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin] [scrollbar-color:#DCD6C8_transparent]">
        {!hasAny && (
          <p className="px-3 py-8 text-center text-[13px] text-[#6B7A70]">
            {t("assistant.noChats")}
          </p>
        )}

        {sectionOrder.map((group) => {
          const items = groups[group];
          if (items.length === 0) return null;

          return (
            <section key={group} className="pt-3">
              <h3 className="px-3 pb-1 text-[12px] font-medium text-[#6B7A70]">
                {sectionLabels[group]}
              </h3>
              <ul className="flex flex-col gap-0.5">
                {items.map((conv) => {
                  const isActive = conv.id === currentConversationId;
                  const isDeleting = conv.id === deletingId;
                  const title = conv.title || t("assistant.untitled");

                  return (
                    <li
                      key={conv.id}
                      className={cn(
                        "group flex items-center rounded-[10px] transition-colors",
                        isActive
                          ? "bg-[#E6EFE9] font-medium text-[#0F5132]"
                          : "text-[#4C5A52] hover:bg-[#F7F4EC]",
                        isDeleting && "animate-pulse",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSwitch(conv.id)}
                        disabled={disabled || isDeleting}
                        aria-current={isActive ? "true" : undefined}
                        title={title}
                        className="min-h-11 min-w-0 flex-1 rounded-[10px] ps-3 text-[14px] leading-[2.2]"
                      >
                        {/* Each title reads in its own direction, but they all
                            line up on the page's starting side. English titles
                            need a Latin font: Nastaliq has hardly any space. */}
                        <span
                          dir="auto"
                          className={cn(
                            "block truncate",
                            dir === "rtl" ? "text-right" : "text-left",
                            !/[\u0600-\u06FF]/.test(title) && "font-manrope",
                          )}
                        >
                          {title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(conv.id)}
                        disabled={disabled || isDeleting}
                        aria-label={`${t("assistant.deleteChat")}: ${title}`}
                        title={t("assistant.deleteChat")}
                        className="grid h-11 w-10 shrink-0 place-items-center rounded-[10px] text-[#6B7A70] opacity-0 transition-opacity hover:text-[#B3261E] focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
