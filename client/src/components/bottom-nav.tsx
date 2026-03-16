import { Link, useRoute } from "wouter";
import { Home, CalendarDays, Ticket, Map, LinkIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItemConfig {
  href: string;
  icon: LucideIcon;
  label: string;
  match: string;
  matchPrefix?: string;
}

function NavItem({ item }: { item: NavItemConfig }) {
  const [isExactMatch] = useRoute(item.match);
  const prefixPattern = item.matchPrefix ? `${item.matchPrefix}/:rest*` : "___never___";
  const [isPrefixMatch] = useRoute(prefixPattern);
  const isActive = isExactMatch || isPrefixMatch;

  return (
    <Link href={item.href}>
      <button
        className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all min-w-[52px] ${
          isActive
            ? "text-[#e2c36b]"
            : "text-white/40 hover:text-white/60"
        }`}
        data-testid={`nav-${item.label}`}
      >
        <item.icon className={`w-5 h-5 ${isActive ? "drop-shadow-[0_0_6px_rgba(226,195,107,0.4)]" : ""}`} />
        <span className="text-[10px] font-medium">{item.label}</span>
      </button>
    </Link>
  );
}

export default function BottomNav() {
  const navItems: NavItemConfig[] = [
    { href: "/", icon: Home, label: "الرئيسية", match: "/" },
    { href: "/bookings", icon: Ticket, label: "الحجوزات", match: "/bookings" },
    { href: "/map", icon: Map, label: "الخريطة", match: "/map" },
    { href: "/links", icon: LinkIcon, label: "روابط", match: "/links" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#13202b]/95 backdrop-blur-xl border-t border-white/[0.08] safe-area-bottom" dir="rtl" data-testid="bottom-nav">
      <div className="flex items-center justify-around max-w-lg mx-auto py-1.5 px-1">
        {navItems.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}
      </div>
    </nav>
  );
}
