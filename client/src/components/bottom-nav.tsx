import { Link, useRoute } from "wouter";
import { Home, CalendarDays, Ticket, Map, LinkIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import logoImg from "@assets/Sulaiman_and_Esraa-v02-02_1773658239497.png";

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
        className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all min-w-[48px] ${
          isActive
            ? "text-[#e2c36b]"
            : "text-white/40 hover:text-white/60"
        }`}
        data-testid={`nav-${item.label}`}
      >
        <item.icon className={`w-[18px] h-[18px] ${isActive ? "drop-shadow-[0_0_6px_rgba(226,195,107,0.4)]" : ""}`} />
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

  const leftItems = navItems.slice(0, 2);
  const rightItems = navItems.slice(2);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#13202b] backdrop-blur-xl border-t border-[#e2c36b]/15 safe-area-bottom" dir="rtl" data-testid="bottom-nav">
      <div className="flex items-end justify-around max-w-lg mx-auto pb-1.5 pt-1 px-1 relative">
        {leftItems.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}

        <div className="flex flex-col items-center -mt-3 relative" data-testid="nav-logo-center">
          <div className="w-11 h-11 rounded-full bg-[#13202b] border-2 border-[#e2c36b]/30 flex items-center justify-center shadow-lg shadow-black/30 -mb-0.5">
            <img src={logoImg} alt="Logo" className="w-6 h-6 object-contain invert opacity-80" />
          </div>
        </div>

        {rightItems.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}
      </div>
    </nav>
  );
}
