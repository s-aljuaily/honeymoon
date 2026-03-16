import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Globe, MapPin, Ticket, Phone, BedDouble, Plane, ShieldCheck } from "lucide-react";
import type { Hotel, Activity, Place } from "@shared/schema";

const usefulLinks = [
  { title: "سفارة المملكة العربية السعودية في جنوب أفريقيا", url: "https://embassies.mofa.gov.sa/sites/SouthAfrica/EN/Pages/default.aspx", icon: ShieldCheck, category: "طوارئ" },
  { title: "رقم الطوارئ - جنوب أفريقيا", url: "tel:10111", icon: Phone, category: "طوارئ" },
  { title: "الإسعاف - جنوب أفريقيا", url: "tel:10177", icon: Phone, category: "طوارئ" },
  { title: "Cape Town Tourism", url: "https://www.capetown.travel/", icon: Globe, category: "سياحة" },
  { title: "South Africa Tourism", url: "https://www.southafrica.net/", icon: Globe, category: "سياحة" },
  { title: "Garden Route Info", url: "https://www.gardenroute.com/", icon: Globe, category: "سياحة" },
  { title: "SANParks - المحميات الوطنية", url: "https://www.sanparks.org/", icon: Globe, category: "سياحة" },
  { title: "Qatar Airways", url: "https://www.qatarairways.com/", icon: Plane, category: "طيران" },
];

export default function LinksPage() {
  const { data: hotels } = useQuery<Hotel[]>({ queryKey: ["/api/hotels"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: places } = useQuery<Place[]>({ queryKey: ["/api/places"] });

  const bookingActivities = activities?.filter(a => a.bookingRequired && a.bookingUrl) || [];
  const grouped = new Map<string, typeof usefulLinks>();
  usefulLinks.forEach(link => {
    const cat = link.category;
    const list = grouped.get(cat) || [];
    list.push(link);
    grouped.set(cat, list);
  });

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] pb-20">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-links-title">روابط مفيدة</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-6">
        {Array.from(grouped.entries()).map(([category, links]) => (
          <section key={category}>
            <p className="text-xs font-bold text-slate-700 mb-2">{category}</p>
            <div className="space-y-1.5">
              {links.map((link, i) => {
                const Icon = link.icon;
                return (
                  <a
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-[#e2c36b]/40 transition"
                    data-testid={`useful-link-${i}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#a67c2e] shrink-0" />
                      <span className="text-sm text-slate-800">{link.title}</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                );
              })}
            </div>
          </section>
        ))}

        <section>
          <p className="text-xs font-bold text-slate-700 mb-2">الفنادق</p>
          <div className="space-y-1.5">
            {hotels?.map(hotel => (
              <div key={hotel.id} className="rounded-xl border border-stone-200 bg-white p-3" data-testid={`link-hotel-${hotel.id}`}>
                <div className="flex items-center gap-2.5 mb-2">
                  <BedDouble className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{hotel.nameAr}</p>
                    <p className="text-[10px] text-slate-500">{hotel.cityAr}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {hotel.officialWebsite && (
                    <a href={hotel.officialWebsite} target="_blank" rel="noreferrer" className="text-[11px] text-sky-600 hover:underline flex items-center gap-1">
                      <Globe className="w-3 h-3" /> الموقع
                    </a>
                  )}
                  {hotel.bookingUrl && (
                    <a href={hotel.bookingUrl} target="_blank" rel="noreferrer" className="text-[11px] text-amber-600 hover:underline flex items-center gap-1">
                      <Ticket className="w-3 h-3" /> الحجز
                    </a>
                  )}
                  {hotel.mapUrl && (
                    <a href={hotel.mapUrl} target="_blank" rel="noreferrer" className="text-[11px] text-slate-500 hover:underline flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> الخريطة
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <p className="text-xs font-bold text-slate-700 mb-2">روابط الحجز السريع</p>
          <div className="space-y-1.5">
            {bookingActivities.map(act => (
              <a
                key={act.id}
                href={act.bookingUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-amber-200 transition"
                data-testid={`link-booking-${act.id}`}
              >
                <div className="flex items-center gap-2.5">
                  <Ticket className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-sm text-slate-800">{act.nameAr}</p>
                    {act.category && <p className="text-[10px] text-slate-400">{act.category}</p>}
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
