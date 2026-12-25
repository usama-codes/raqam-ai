"use client";

import * as React from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { detectProvider, type AiProvider } from "@/lib/ai/providers";

/** The signed-in user's stored AI keys. `undefined` while loading. */
export function useAiKeys() {
  const data = useQuery(api.aiKeys.list);
  return {
    keys: data?.keys,
    hasSharedKey: data?.hasSharedKey ?? false,
    setActive: useMutation(api.aiKeys.setActive),
    remove: useMutation(api.aiKeys.remove),
  };
}

export type AiKeyFormError =
  | "empty"
  | "rejected"
  | "unreachable"
  | "not_configured"
  | "failed";

/**
 * State for adding a key, shared by onboarding and Settings. Pasting a key picks
 * its provider, unless `lockProvider` is set (replacing one provider's key).
 */
export function useAiKeyForm(
  initialProvider: AiProvider = "gemini",
  lockProvider = false,
) {
  const save = useAction(api.aiKeysNode.save);
  const [provider, setProvider] = React.useState<AiProvider>(initialProvider);
  const [apiKey, setApiKey] = React.useState("");
  const [error, setError] = React.useState<AiKeyFormError | null>(null);

  return {
    provider,
    apiKey,
    error,
    changeProvider: (next: AiProvider) => {
      setProvider(next);
      setError(null);
    },
    changeKey: (next: string) => {
      setApiKey(next);
      setError(null);
      const detected = lockProvider ? null : detectProvider(next);
      if (detected) setProvider(detected);
    },
    /** Resolves true once the provider accepted the key and it is stored. */
    submit: async (): Promise<boolean> => {
      if (!apiKey.trim()) {
        setError("empty");
        return false;
      }
      setError(null);
      try {
        const result = await save({ provider, apiKey });
        if (!result.ok) {
          setError(result.error);
          return false;
        }
        setApiKey("");
        return true;
      } catch {
        setError("failed");
        return false;
      }
    },
  };
}

export type AiKeyForm = ReturnType<typeof useAiKeyForm>;
