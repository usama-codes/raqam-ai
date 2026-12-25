"use client";

import * as React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/shared/Toast";
import { StatefulButton } from "@/components/ui/stateful-button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAiKeyForm, useAiKeys } from "@/hooks/useAiKeys";
import {
  AI_PROVIDERS,
  PROVIDER_CONFIG,
  type AiProvider,
} from "@/lib/ai/providers";
import { AiKeyFields } from "./AiKeyFields";

const quietBtn =
  "inline-flex min-h-11 items-center rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-[#F1EEE4]";

type StoredKey = NonNullable<ReturnType<typeof useAiKeys>["keys"]>[number];

/** Settings card: add, replace, switch between and remove AI keys. */
export function AiKeySettings() {
  const { t } = useLanguage();
  const { addToast } = useToast();
  const { keys, hasSharedKey, setActive, remove } = useAiKeys();
  // "new", or the provider whose key is being replaced.
  const [editing, setEditing] = React.useState<"new" | AiProvider | null>(null);
  const [removing, setRemoving] = React.useState<StoredKey | null>(null);

  const attempt = (work: Promise<unknown>) =>
    work.catch(() =>
      addToast({ type: "error", title: t("aiKey.error.failed") }),
    );

  const unused = AI_PROVIDERS.filter(
    (p) => !keys?.some((k) => k.provider === p),
  );
  const formOpen = keys !== undefined && (keys.length === 0 || editing !== null);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-[#E7E2D6] bg-white p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[19px] font-bold">{t("aiKey.title")}</h2>
        <p className="text-[14px] leading-[1.9] text-[#6B7A70]">
          {t("aiKey.desc")}
        </p>
        {hasSharedKey && keys?.length === 0 && (
          <p className="text-[14px] leading-[1.9] text-[#6B7A70]">
            {t("aiKey.sharedNote")}
          </p>
        )}
      </div>

      {keys === undefined && (
        <div className="h-16 animate-pulse rounded-[12px] bg-[#F1EEE4]" />
      )}

      {keys && keys.length > 0 && (
        <ul className="flex flex-col">
          {keys.map((k) => {
            const name = PROVIDER_CONFIG[k.provider].name;
            return (
              <li
                key={k.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#F1EEE4] py-3 first:border-t-0 first:pt-0"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-2.5 text-[15px] font-semibold">
                    <bdi className="font-manrope">{name}</bdi>
                    {k.isActive && (
                      <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-[12px] font-medium text-[#0F5132]">
                        {t("aiKey.inUse")}
                      </span>
                    )}
                  </span>
                  <span className="text-[13px] text-[#6B7A70]">
                    {t("aiKey.endsWith")}{" "}
                    <bdi className="font-[var(--font-geist-mono)]">
                      {k.lastFour}
                    </bdi>
                  </span>
                </div>
                <div className="-mx-3 flex flex-wrap">
                  {!k.isActive && (
                    <button
                      type="button"
                      className={`${quietBtn} text-[#0F5132]`}
                      aria-label={`${t("aiKey.use")}: ${name}`}
                      onClick={() => void attempt(setActive({ keyId: k.id }))}
                    >
                      {t("aiKey.use")}
                    </button>
                  )}
                  <button
                    type="button"
                    className={`${quietBtn} text-[#4C5A52]`}
                    aria-label={`${t("aiKey.replace")}: ${name}`}
                    onClick={() => setEditing(k.provider)}
                  >
                    {t("aiKey.replace")}
                  </button>
                  <button
                    type="button"
                    className={`${quietBtn} text-[#B3261E]`}
                    aria-label={`${t("aiKey.remove")}: ${name}`}
                    onClick={() => setRemoving(k)}
                  >
                    {t("aiKey.remove")}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {formOpen && (
        <KeyForm
          key={editing}
          provider={
            editing && editing !== "new" ? editing : (unused[0] ?? "gemini")
          }
          stored={keys.map((k) => k.provider)}
          replacing={editing !== null && editing !== "new"}
          onDone={() => setEditing(null)}
          onCancel={keys.length > 0 ? () => setEditing(null) : undefined}
        />
      )}

      {keys && keys.length > 0 && editing === null && unused.length > 0 && (
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="inline-flex min-h-11 w-fit items-center rounded-[10px] border border-[#CBD9CF] bg-[#F4F8F5] px-4 text-[14px] text-[#0F5132] transition-colors hover:bg-[#E6EFE9]"
        >
          {t("aiKey.add")}
        </button>
      )}

      <AlertDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
      >
        <AlertDialogContent className="border-[#E7E2D6] bg-white sm:max-w-sm">
          <AlertDialogHeader className="text-start">
            <AlertDialogTitle className="text-[18px] font-bold text-[#14231B]">
              {t("aiKey.removeTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[14px] leading-[2] text-[#6B7A70]">
              {removing && (
                <bdi className="block font-manrope font-medium text-[#14231B]">
                  {PROVIDER_CONFIG[removing.provider].name}
                </bdi>
              )}
              {!removing?.isActive
                ? t("aiKey.removeOther")
                : (keys?.length ?? 0) > 1
                  ? t("aiKey.removeSwitch")
                  : hasSharedKey
                    ? t("aiKey.removeOther")
                    : t("aiKey.removeLast")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2.5">
            <AlertDialogCancel className="rounded-[10px] border-[#DCD6C8] bg-white px-4 py-2.5 text-[14px] hover:bg-[#FBF9F4]">
              {t("aiKey.keep")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (removing) void attempt(remove({ keyId: removing.id }));
                setRemoving(null);
                setEditing(null);
              }}
              className="rounded-[10px] border-0 bg-[#B3261E] px-5 py-2.5 text-[14px] text-white hover:bg-[#8C1E18]"
            >
              {t("aiKey.remove")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function KeyForm({
  provider,
  stored,
  replacing,
  onDone,
  onCancel,
}: {
  provider: AiProvider;
  stored: AiProvider[];
  replacing: boolean;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const { t } = useLanguage();
  const form = useAiKeyForm(provider, replacing);
  // As of opening the form, so the hint does not appear right after saving.
  const [storedBefore] = React.useState(stored);

  return (
    <div className="flex flex-col gap-4 border-t border-[#F1EEE4] pt-4">
      {replacing && (
        <p className="text-[15px] font-semibold">
          {t("aiKey.replace")}: <bdi className="font-manrope">{PROVIDER_CONFIG[form.provider].name}</bdi>
        </p>
      )}
      <AiKeyFields form={form} lockProvider={replacing} />
      {!replacing && storedBefore.includes(form.provider) && (
        <p className="text-[13px] leading-[1.9] text-[#7A5B00]">
          {t("aiKey.replaceHint")}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <StatefulButton
          onClick={async () => {
            if (!(await form.submit())) throw new Error("key not saved");
          }}
          loadingLabel={t("aiKey.saving")}
          successLabel={t("aiKey.saved")}
          onSuccessSettle={onDone}
        >
          {t("aiKey.save")}
        </StatefulButton>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={`${quietBtn} text-[#4C5A52]`}
          >
            {t("aiKey.cancel")}
          </button>
        )}
      </div>
    </div>
  );
}
