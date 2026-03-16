import { Link, useRoute } from "wouter";
import { Home, CalendarDays, Ticket, Map, LinkIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItemConfig {
  href: string;
  icon: LucideIcon;
  label: string;
  match: string;
}

function NavItem({ item }: { item: NavItemConfig }) {
  const [isActive] = useRoute(item.match);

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
        <item.icon className={`w-[20px] h-[20px] ${isActive ? "drop-shadow-[0_0_6px_rgba(226,195,107,0.4)]" : ""}`} />
        <span className="text-[9px] font-medium">{item.label}</span>
      </button>
    </Link>
  );
}

export default function BottomNav() {
  const navItems: NavItemConfig[] = [
    { href: "/", icon: Home, label: "الرئيسية", match: "/" },
    { href: "/itinerary", icon: CalendarDays, label: "البرنامج", match: "/itinerary" },
    { href: "/bookings", icon: Ticket, label: "الحجوزات", match: "/bookings" },
    { href: "/map", icon: Map, label: "الخريطة", match: "/map" },
    { href: "/links", icon: LinkIcon, label: "روابط", match: "/links" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#13202b] backdrop-blur-xl border-t border-[#e2c36b]/15 safe-area-bottom" dir="rtl" data-testid="bottom-nav">
      <div className="flex items-center justify-around max-w-lg mx-auto pb-1.5 pt-1 px-2">
        {navItems.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}
      </div>
    </nav>
  );
}
