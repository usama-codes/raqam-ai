"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@clerk/nextjs";
import { Tooltip } from "@base-ui/react/tooltip";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  MessageSquare,
  Settings,
  Upload,
  LogOut,
  Menu,
  Search,
  Keyboard,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/components/LanguageProvider";
import { useKeyboardShortcuts } from "@/components/keyboard/KeyboardShortcutsProvider";
import { Kbd, useModKeyLabel } from "@/components/keyboard/Kbd";
import {
  MobileMoreSheet,
  isMobileMoreRoute,
} from "@/components/layout/MobileMoreSheet";

type NavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Literacy-bridge entry — stronger visual weight */
  featured?: boolean;
};

function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Text that fades away when the sidebar shrinks to icons. It stays in the
 *  page, so links and buttons keep their names for screen readers. */
const fade = (open: boolean) =>
  cn(
    "transition-opacity duration-150 motion-reduce:transition-none",
    open ? "opacity-100" : "opacity-0",
  );

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#E8B931] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3B26]";

/** Names an icon on hover or focus while the sidebar shows icons only. */
function RailTip({
  label,
  open,
  children,
}: {
  label: string;
  open: boolean;
  children: React.ReactElement;
}) {
  const { language } = useLanguage();

  return (
    <Tooltip.Root disabled={open}>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side={language === "ur" ? "left" : "right"}
          sideOffset={10}
          className="z-50"
        >
          <Tooltip.Popup className="rounded-[8px] bg-[#14231B] px-3 py-1 text-[13px] leading-[1.9] text-white shadow-lg">
            {label}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  featured,
  open,
  onSelect,
}: NavLink & { active: boolean; open: boolean; onSelect: () => void }) {
  const reduceMotion = useReducedMotion();

  return (
    <RailTip label={label} open={open}>
      <Link
        href={href}
        onClick={onSelect}
        aria-current={active ? "page" : undefined}
        className={cn(
          // Logical padding — icons stay on the inline-start side in RTL/LTR
          "relative flex items-center gap-3 rounded-[12px] ps-3 pe-3 py-2.5 short:py-1.5 leading-[1.7] outline-none transition-colors",
          "focus-visible:ring-2 focus-visible:ring-[#E8B931] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3B26]",
          featured ? "min-h-12 text-[16px]" : "min-h-11 text-[15px]",
          active
            ? "bg-[#E8B931] font-semibold text-[#0B3B26] shadow-[0_1px_0_rgba(0,0,0,0.12)]"
            : featured
              ? "bg-[#E8B931]/16 font-medium text-[#F7ECC0] hover:bg-[#E8B931]/25"
              : "bg-transparent text-[#C4D6C9] hover:bg-white/[0.09]",
        )}
      >
        {active && !reduceMotion ? (
          <motion.span
            layoutId="sidebar-active-pill"
            className="pointer-events-none absolute inset-0 rounded-[12px] bg-[#E8B931]"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            aria-hidden
          />
        ) : null}
        <span className="relative z-[1] grid w-6 shrink-0 place-items-center">
          <Icon
            className={cn(
              featured ? "h-6 w-6" : "h-[22px] w-[22px]",
              active
                ? "text-[#0B3B26]"
                : featured
                  ? "text-[#E8B931]"
                  : "text-[#8FB49E]",
            )}
            aria-hidden
          />
        </span>
        <span
          className={cn(
            "relative z-[1] min-w-0 flex-1 overflow-visible whitespace-nowrap",
            fade(open),
          )}
        >
          {label}
        </span>
      </Link>
    </RailTip>
  );
}

function NavSection({
  title,
  items,
  pathname,
  open,
  onSelect,
}: {
  title: string;
  items: NavLink[];
  pathname: string;
  open: boolean;
  onSelect: () => void;
}) {
  return (
    <div className="flex flex-col gap-1 short:gap-0.5">
      {/* Keeps its height when faded, so the icons below never shift */}
      <span
        className={cn(
          "whitespace-nowrap px-3 pb-1.5 short:sr-only text-[12px] leading-[1.7] text-[#5F8C74]",
          fade(open),
        )}
      >
        {title}
      </span>
      {items.map((item) => (
        <NavItem
          key={item.href}
          {...item}
          active={isNavActive(pathname, item.href)}
          open={open}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { openPalette, openHelp } = useKeyboardShortcuts();
  const mod = useModKeyLabel();

  // Icons only until the menu button is pressed. Picking a page, from here or
  // from the keyboard, goes back to icons.
  const [open, setOpen] = React.useState(false);
  const [lastPath, setLastPath] = React.useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  const collapse = () => setOpen(false);

  const displayName = user?.name || user?.username || t("nav.userFallback");
  const displayContact = user?.email || user?.phone || user?.username || "";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 1)
    .toUpperCase();

  // 1) Primary — dashboard, assistant (literacy bridge), transactions
  const mainNav: NavLink[] = [
    {
      href: "/dashboard",
      label: t("nav.dashboard"),
      icon: LayoutDashboard,
    },
    {
      href: "/assistant",
      label: t("nav.assistant"),
      icon: MessageSquare,
      featured: true,
    },
    {
      href: "/transactions",
      label: t("nav.transactions"),
      icon: ArrowLeftRight,
    },
  ];

  // 2) Money — budgets + goals (second of max two section labels)
  const moneyNav: NavLink[] = [
    { href: "/budgets", label: t("nav.budgets"), icon: Wallet },
    { href: "/goals", label: t("nav.goals"), icon: Target },
  ];

  // 3) Tools — no third section title (plan: max 2 labels); Settings last
  const toolsNav: NavLink[] = [
    { href: "/import", label: t("nav.import"), icon: Upload },
    { href: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  return (
    <Tooltip.Provider delay={200}>
      <aside
        id="app-sidebar"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col gap-6 overflow-hidden bg-[#0B3B26] px-3.5 py-5 short:gap-4 short:py-4 text-[#DCE7DF] lg:flex",
          "transition-[width] duration-200 ease-out motion-reduce:transition-none",
          open ? "w-[268px]" : "w-[76px]",
        )}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="app-sidebar"
            aria-label={t(open ? "nav.collapse" : "nav.expand")}
            title={t(open ? "nav.collapse" : "nav.expand")}
            className={cn(
              "grid h-12 w-12 shrink-0 place-items-center rounded-[12px] text-[#C4D6C9] transition-colors hover:bg-white/10 hover:text-white",
              focusRing,
            )}
          >
            <Menu className="h-[22px] w-[22px]" aria-hidden />
          </button>
          <div
            aria-hidden={!open}
            className={cn(
              "flex items-center gap-2.5 whitespace-nowrap",
              fade(open),
            )}
          >
            <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] bg-[#E8B931] pb-1 font-[var(--font-noto-nastaliq-urdu)] text-[19px] font-bold leading-none text-[#0B3B26]">
              ر
            </div>
            <div className="flex flex-col">
              <span className="font-[var(--font-noto-nastaliq-urdu)] text-[20px] font-bold leading-[1.5] text-white">
                رقم
              </span>
              <span className="font-[var(--font-manrope)] text-[10px] tracking-[.22em] text-[#8FB49E]">
                RAQAM&nbsp;AI
              </span>
            </div>
          </div>
        </div>

        {/* Command palette entry — mirrors Ctrl/⌘+K for mouse users */}
        <RailTip label={t("keyboard.openPalette")} open={open}>
          <button
            type="button"
            onClick={openPalette}
            aria-keyshortcuts="Control+K Meta+K"
            className={cn(
              "flex min-h-11 shrink-0 items-center gap-3 rounded-[12px] border border-white/[0.12] bg-white/[0.05] ps-[11px] pe-3 text-[14px] text-[#B9CFC1] transition-colors hover:bg-white/[0.09] hover:text-white",
              focusRing,
            )}
          >
            <span className="grid w-6 shrink-0 place-items-center">
              <Search
                className="h-[18px] w-[18px] text-[#8FB49E]"
                aria-hidden
              />
            </span>
            <span
              className={cn(
                "min-w-0 flex-1 whitespace-nowrap text-start",
                fade(open),
              )}
            >
              {t("keyboard.openPalette")}
            </span>
            <span
              aria-hidden
              className={cn("inline-flex items-center gap-1", fade(open))}
              dir="ltr"
            >
              <Kbd tone="dark">{mod}</Kbd>
              <Kbd tone="dark">K</Kbd>
            </span>
          </button>
        </RailTip>

        <nav
          // On short windows the links scroll, without showing a scroll bar. The
          // padding keeps focus rings from being cut off.
          className="-mx-2 flex min-h-0 flex-1 flex-col gap-6 short:gap-2 overflow-y-auto overflow-x-hidden px-2 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={t("nav.sectionMain")}
        >
          <NavSection
            title={t("nav.sectionMain")}
            items={mainNav}
            pathname={pathname}
            open={open}
            onSelect={collapse}
          />
          <NavSection
            title={t("nav.sectionMoney")}
            items={moneyNav}
            pathname={pathname}
            open={open}
            onSelect={collapse}
          />
          {/* Tools: untitled group under a soft divider — keeps section labels ≤ 2 */}
          <div className="flex flex-col gap-1 border-t border-white/[0.1] pt-4 short:gap-0.5 short:pt-2">
            {toolsNav.map((item) => (
              <NavItem
                key={item.href}
                {...item}
                active={isNavActive(pathname, item.href)}
                open={open}
                onSelect={collapse}
              />
            ))}
          </div>
        </nav>

        {/* User + sign-out. As icons only the avatar shows, and opens the rest. */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[.12] pt-4 short:pt-3">
          <RailTip label={displayName} open={open}>
            <button
              type="button"
              onClick={() => setOpen(true)}
              // Only a control while collapsed; open, it is just the user's name
              tabIndex={open ? -1 : 0}
              className={cn(
                "flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full ps-0.5 text-start",
                open && "cursor-default",
                focusRing,
              )}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1E5B3E] text-[14px] text-[#DCE7DF]">
                {initials || "؟"}
              </span>
              <span
                className={cn(
                  "flex min-w-0 flex-col leading-[1.6]",
                  fade(open),
                )}
              >
                <span className="truncate text-[14px] text-white">
                  {displayName}
                </span>
                {displayContact ? (
                  <span className="truncate font-[var(--font-manrope)] text-[11px] text-[#8FB49E]">
                    {displayContact}
                  </span>
                ) : null}
              </span>
            </button>
          </RailTip>
          <div className={cn("shrink-0", open ? "flex gap-2" : "hidden")}>
            <button
              type="button"
              onClick={openHelp}
              aria-label={t("keyboard.openHelp")}
              aria-keyshortcuts="Shift+?"
              title={`${t("keyboard.openHelp")} (?)`}
              className={cn(
                "grid h-11 w-11 place-items-center rounded-[10px] text-[#8FB49E] transition-colors hover:bg-white/10 hover:text-white",
                focusRing,
              )}
            >
              <Keyboard className="h-5 w-5" aria-hidden />
            </button>
            <SignOutButton redirectUrl="/login">
              <button
                type="button"
                aria-label={t("nav.signOut")}
                title={t("nav.signOut")}
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-[10px] text-[#8FB49E] transition-colors hover:bg-white/10 hover:text-white",
                  focusRing,
                )}
              >
                <LogOut className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
              </button>
            </SignOutButton>
          </div>
        </div>
      </aside>
    </Tooltip.Provider>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [moreOpen, setMoreOpen] = React.useState(false);

  // گھر · لین دین · معاون (center) · بجٹ · مزید
  const sideTabs: {
    id: string;
    href?: string;
    label: string;
    icon: LucideIcon;
    more?: boolean;
  }[] = [
    {
      id: "home",
      href: "/dashboard",
      label: t("nav.home"),
      icon: LayoutDashboard,
    },
    {
      id: "txns",
      href: "/transactions",
      label: t("nav.transactions"),
      icon: ArrowLeftRight,
    },
    {
      id: "budgets",
      href: "/budgets",
      label: t("nav.budgets"),
      icon: Wallet,
    },
    {
      id: "more",
      label: t("nav.more"),
      icon: Menu,
      more: true,
    },
  ];

  // Split around center assistant: [home, txns] | assistant | [budgets, more]
  const leftTabs = sideTabs.slice(0, 2);
  const rightTabs = sideTabs.slice(2);
  const assistantActive = isNavActive(pathname, "/assistant");
  const moreActive = isMobileMoreRoute(pathname);

  return (
    <>
      <nav
        aria-label={t("nav.sectionMain")}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E7E2D6] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="relative flex h-[3.75rem] items-stretch justify-around px-1">
          {leftTabs.map((item) => (
            <MobileTab
              key={item.id}
              href={item.href!}
              label={item.label}
              icon={item.icon}
              active={isNavActive(pathname, item.href!)}
              reduceMotion={!!reduceMotion}
            />
          ))}

          {/* Center hero — Assistant (literacy bridge) */}
          <Link
            href="/assistant"
            aria-current={assistantActive ? "page" : undefined}
            className="relative flex w-[4.75rem] shrink-0 flex-col items-center justify-end rounded-[12px] pb-1 outline-none focus-visible:ring-2 focus-visible:ring-[#E8B931] focus-visible:ring-offset-2"
          >
            <span
              className={cn(
                "absolute -top-5 flex h-14 w-14 items-center justify-center rounded-full transition-transform",
                assistantActive
                  ? "bg-[#E8B931] text-[#0B3B26] shadow-[0_6px_16px_rgba(232,185,49,0.45)]"
                  : "bg-[#0F5132] text-[#E8B931] shadow-[0_6px_16px_rgba(15,81,50,0.35)] active:scale-95",
              )}
            >
              <MessageSquare className="h-6 w-6" aria-hidden />
            </span>
            <span
              className={cn(
                "mt-[1.85rem] max-w-full truncate text-[12px] leading-[1.3]",
                assistantActive
                  ? "font-semibold text-[#0F5132]"
                  : "font-medium text-[#0F5132]",
              )}
            >
              {t("nav.assistant")}
            </span>
          </Link>

          {rightTabs.map((item) =>
            item.more ? (
              <button
                key={item.id}
                type="button"
                onClick={() => setMoreOpen(true)}
                aria-expanded={moreOpen}
                aria-haspopup="dialog"
                className={cn(
                  "relative flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] leading-[1.3] outline-none",
                  "focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2",
                  moreActive || moreOpen
                    ? "font-semibold text-[#0F5132]"
                    : "text-[#6B7A70]",
                )}
              >
                {(moreActive || moreOpen) && !reduceMotion ? (
                  <motion.span
                    layoutId="mobile-tab"
                    className="pointer-events-none absolute inset-x-1 inset-y-1 rounded-[12px] bg-[#E6EFE9]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden
                  />
                ) : (moreActive || moreOpen) && reduceMotion ? (
                  <span
                    className="pointer-events-none absolute inset-x-1 inset-y-1 rounded-[12px] bg-[#E6EFE9]"
                    aria-hidden
                  />
                ) : null}
                <Menu
                  className="relative z-[1] h-[22px] w-[22px]"
                  aria-hidden
                />
                <span className="relative z-[1] max-w-full truncate">
                  {item.label}
                </span>
              </button>
            ) : (
              <MobileTab
                key={item.id}
                href={item.href!}
                label={item.label}
                icon={item.icon}
                active={isNavActive(pathname, item.href!)}
                reduceMotion={!!reduceMotion}
              />
            ),
          )}
        </div>
      </nav>

      <MobileMoreSheet open={moreOpen} onOpenChange={setMoreOpen} />
    </>
  );
}

function MobileTab({
  href,
  label,
  icon: Icon,
  active,
  reduceMotion,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  reduceMotion: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] leading-[1.3] outline-none",
        "focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2",
        active ? "font-semibold text-[#0F5132]" : "text-[#6B7A70]",
      )}
    >
      {active && !reduceMotion ? (
        <motion.span
          layoutId="mobile-tab"
          className="pointer-events-none absolute inset-x-1 inset-y-1 rounded-[12px] bg-[#E6EFE9]"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          aria-hidden
        />
      ) : active && reduceMotion ? (
        <span
          className="pointer-events-none absolute inset-x-1 inset-y-1 rounded-[12px] bg-[#E6EFE9]"
          aria-hidden
        />
      ) : null}
      <Icon className="relative z-[1] h-[22px] w-[22px]" aria-hidden />
      <span className="relative z-[1] max-w-full truncate">{label}</span>
    </Link>
  );
}
