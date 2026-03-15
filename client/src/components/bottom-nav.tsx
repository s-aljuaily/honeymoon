import { Link, useRoute } from "wouter";
import { Home, Calendar, Ticket, Plane, Heart } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo } from "react";

interface NavItemConfig {
  href: string;
  icon: LucideIcon;
  label: string;
  match: string;
  matchPrefix?: string;
}

function getCurrentDayNumber(): number {
  const tripStart = new Date("2026-04-21T00:00:00");
  const tripEnd = new Date("2026-05-02T23:59:59");
  const now = new Date();

  if (now < tripStart) return 1;
  if (now > tripEnd) return 12;

  const diffMs = now.getTime() - tripStart.getTime();
  const dayNum = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.min(Math.max(dayNum, 1), 12);
}

function NavItem({ item }: { item: NavItemConfig }) {
  const [isExactMatch] = useRoute(item.match);
  const prefixPattern = item.matchPrefix ? `${item.matchPrefix}/:rest*` : "___never___";
  const [isPrefixMatch] = useRoute(prefixPattern);
  const isActive = isExactMatch || isPrefixMatch;

  return (
    <Link href={item.href}>
      <button
        className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all min-w-[56px] ${
          isActive
            ? "text-[#14b8a6]"
            : "text-white/50 hover:text-white/70"
        }`}
        data-testid={`nav-${item.label}`}
      >
        <item.icon className={`w-5 h-5 ${isActive ? "drop-shadow-[0_0_6px_rgba(20,184,166,0.5)]" : ""}`} />
        <span className="text-[10px] font-medium">{item.label}</span>
      </button>
    </Link>
  );
}

export default function BottomNav() {
  const todayDayNumber = useMemo(() => getCurrentDayNumber(), []);

  const navItems: NavItemConfig[] = [
    { href: "/", icon: Home, label: "الرئيسية", match: "/" },
    { href: `/day/${todayDayNumber}`, icon: Calendar, label: "اليوم", match: "___never___", matchPrefix: "/day" },
    { href: "/bookings", icon: Ticket, label: "الحجوزات", match: "/bookings" },
    { href: "/flights", icon: Plane, label: "الطيران", match: "/flights" },
    { href: "/love-messages", icon: Heart, label: "حب", match: "/love-messages" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0f1923]/95 backdrop-blur-xl border-t border-white/[0.08] safe-area-bottom md:hidden" dir="rtl" data-testid="bottom-nav">
      <div className="flex items-center justify-around max-w-lg mx-auto py-2 px-2">
        {navItems.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}
      </div>
    </nav>
  );
}
