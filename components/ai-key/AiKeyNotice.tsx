"use client";

import Link from "next/link";
import { KeyRound } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useAiKeys } from "@/hooks/useAiKeys";
import { cn } from "@/lib/utils";

/** Asks a signed-in user without a key to add one. Renders nothing otherwise. */
export function AiKeyNotice({ className }: { className?: string }) {
  const { t } = useLanguage();
  const { keys, hasSharedKey } = useAiKeys();
  if (!keys || keys.length > 0 || hasSharedKey) return null;

  return (
    <section
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[#E8D9A8] bg-[#FDF8E7] px-5 py-4",
        className,
      )}
    >
      <KeyRound className="h-5 w-5 shrink-0 text-[#7A5B00]" aria-hidden />
      <div className="min-w-0 flex-1 basis-52">
        <p className="text-[15px] font-bold leading-[1.8]">
          {t("aiKey.noticeTitle")}
        </p>
        <p className="text-[13px] leading-[1.8] text-[#4C5A52]">
          {t("aiKey.noticeDesc")}
        </p>
      </div>
      <Link
        href="/settings"
        className="inline-flex min-h-11 items-center rounded-[10px] bg-[#0F5132] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#14231B]"
      >
        {t("aiKey.noticeCta")}
      </Link>
    </section>
  );
}
