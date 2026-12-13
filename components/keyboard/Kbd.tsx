import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A single key cap. Always LTR so "Ctrl" / "⌘" read naturally inside RTL text.
 */
export function Kbd({
  children,
  className,
  tone = "light",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <kbd
      dir="ltr"
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-[6px] border px-1.5 font-[var(--font-manrope)] text-[11.5px] font-semibold leading-none",
        tone === "light"
          ? "border-[#DCD6C8] border-b-[2px] bg-white text-[#4C5A52]"
          : "border-white/15 border-b-[2px] bg-white/[0.08] text-[#DCE7DF]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

/** Renders a sequence such as ["G", "D"] with a "then" between keys. */
export function KeySequence({
  keys,
  thenLabel,
  tone,
}: {
  keys: string[];
  thenLabel?: string;
  tone?: "light" | "dark";
}) {
  return (
    <span dir="ltr" className="inline-flex items-center gap-1">
      {keys.map((k, i) => (
        <React.Fragment key={`${k}-${i}`}>
          {i > 0 && thenLabel ? (
            <span className="px-0.5 text-[11px] text-[#8A9690]">{thenLabel}</span>
          ) : null}
          <Kbd tone={tone}>{k}</Kbd>
        </React.Fragment>
      ))}
    </span>
  );
}

/** "⌘" on Apple platforms, "Ctrl" elsewhere. Resolved after mount (SSR-safe). */
export function useModKeyLabel(): string {
  const [label, setLabel] = React.useState("Ctrl");
  React.useEffect(() => {
    const p =
      (navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ?? navigator.platform;
    // External-system read on mount; one-time sync is the intended use.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (/mac|iphone|ipad|ipod/i.test(p)) setLabel("⌘");
  }, []);
  return label;
}
