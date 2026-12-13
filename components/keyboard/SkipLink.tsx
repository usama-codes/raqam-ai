/**
 * First focusable element on the page: hidden until focused, then lets
 * keyboard users jump past the navigation. Targets `#main-content`.
 * Language-agnostic so the public pages (no LanguageProvider) can use it.
 */
export function SkipLink({
  label,
  href = "#main-content",
}: {
  label: string;
  href?: string;
}) {
  return (
    <a
      href={href}
      className="fixed start-4 top-3 z-[100] -translate-y-[200%] rounded-[12px] bg-[#E8B931] px-4 py-2.5 text-[15px] font-semibold text-[#0B3B26] shadow-lg outline-none transition-transform focus-visible:translate-y-0 focus-visible:ring-2 focus-visible:ring-[#0B3B26] focus-visible:ring-offset-2"
    >
      {label}
    </a>
  );
}
