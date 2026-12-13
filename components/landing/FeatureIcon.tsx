import {
  BarChart3,
  BellRing,
  BookOpen,
  Calculator,
  Keyboard,
  MessageSquare,
  Mic,
  Phone,
  Receipt,
  ShieldCheck,
  Target,
  Upload,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { FeatureIconName } from "@/lib/marketing/features";

const ICONS: Record<FeatureIconName, LucideIcon> = {
  message: MessageSquare,
  mic: Mic,
  phone: Phone,
  receipt: Receipt,
  upload: Upload,
  wallet: Wallet,
  target: Target,
  chart: BarChart3,
  calculator: Calculator,
  bell: BellRing,
  book: BookOpen,
  shield: ShieldCheck,
  keyboard: Keyboard,
};

export function FeatureIcon({
  name,
  className,
}: {
  name: FeatureIconName;
  className?: string;
}) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}
