import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { ConvexGuardWrapper } from "@/components/ConvexGuardWrapper";
import { LanguageProvider } from "@/components/LanguageProvider";
import { OnboardingGuard } from "@/components/OnboardingGuard";
import { Sidebar, MobileBottomNav } from "@/components/layout/sidebar";
import { ToastProvider } from "@/components/shared/Toast";
import { KeyboardShortcutsProvider } from "@/components/keyboard/KeyboardShortcutsProvider";
import { SkipToContent } from "@/components/keyboard/SkipToContent";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConvexClientProvider>
      <ConvexGuardWrapper>
        <LanguageProvider>
          <ToastProvider>
            <OnboardingGuard>
              <KeyboardShortcutsProvider>
                <SkipToContent />
                <div className="flex min-h-screen flex-row bg-[#F7F4EC] text-[#14231B]">
                  <Sidebar />
                  <main
                    id="main-content"
                    tabIndex={-1}
                    className="flex min-w-0 flex-1 flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] outline-none lg:pb-0"
                  >
                    {children}
                  </main>
                  <MobileBottomNav />
                </div>
              </KeyboardShortcutsProvider>
            </OnboardingGuard>
          </ToastProvider>
        </LanguageProvider>
      </ConvexGuardWrapper>
    </ConvexClientProvider>
  );
}
