"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { AiKeyForm } from "@/hooks/useAiKeys";
import {
  AI_PROVIDERS,
  PROVIDER_CONFIG,
  type AiProvider,
} from "@/lib/ai/providers";

const fieldCls =
  "h-12 w-full rounded-[12px] border border-[#DCD6C8] bg-[#FBF9F4] px-3.5 text-[15px] text-[#14231B] placeholder:text-[#6B7A70] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/20 focus-visible:outline-none";

/** Provider and key inputs. The parent owns the form state and the save button. */
export function AiKeyFields({
  form,
  lockProvider = false,
}: {
  form: AiKeyForm;
  lockProvider?: boolean;
}) {
  const { t } = useLanguage();
  const id = React.useId();
  const config = PROVIDER_CONFIG[form.provider];

  return (
    <div className="flex flex-col gap-4">
      {!lockProvider && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${id}-provider`}
            className="text-[13px] font-medium text-[#4C5A52]"
          >
            {t("aiKey.provider")}
          </label>
          <select
            id={`${id}-provider`}
            value={form.provider}
            onChange={(e) => form.changeProvider(e.target.value as AiProvider)}
            className={`${fieldCls} font-manrope`}
          >
            {AI_PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {PROVIDER_CONFIG[p].name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <label
            htmlFor={`${id}-key`}
            className="text-[13px] font-medium text-[#4C5A52]"
          >
            {t("aiKey.key")}
          </label>
          <a
            href={config.keyUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-[#0F5132] underline underline-offset-4"
          >
            <span>
              {t("aiKey.getKey")} (<bdi className="font-manrope">{config.name}</bdi>)
            </span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
        <input
          id={`${id}-key`}
          type="password"
          dir={form.apiKey ? "ltr" : undefined}
          value={form.apiKey}
          onChange={(e) => form.changeKey(e.target.value)}
          placeholder={t("aiKey.placeholder")}
          // Not a login: keep password managers from offering to fill or save it.
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          spellCheck={false}
          aria-invalid={form.error !== null}
          aria-describedby={`${id}-note`}
          className={fieldCls}
        />
        <div id={`${id}-note`} className="text-[13px] leading-[1.9]">
          {form.error ? (
            <p role="alert" className="text-[#B3261E]">
              {t(`aiKey.error.${form.error}`)}
            </p>
          ) : (
            <p className="text-[#6B7A70]">{t("aiKey.privacy")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
