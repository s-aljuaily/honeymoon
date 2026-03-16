import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, ExternalLink, Navigation, BedDouble, Utensils, Mountain, ChevronDown } from "lucide-react";
import type { Day, Hotel, Activity } from "@shared/schema";

function getDayColor(dayNumber: number) {
  if (dayNumber <= 0) return "bg-rose-100 text-rose-700";
  if (dayNumber <= 4) return "bg-sky-100 text-sky-700";
  if (dayNumber === 5) return "bg-amber-100 text-amber-700";
  if (dayNumber <= 9) return "bg-emerald-100 text-emerald-700";
  return "bg-violet-100 text-violet-700";
}

function getCategoryIcon(category: string | null) {
  if (!category) return MapPin;
  const lower = category.toLowerCase();
  if (lower.includes("عشاء") || lower.includes("غداء") || lower.includes("كوفي")) return Utensils;
  if (lower.includes("طبيعة") || lower.includes("إطلالة") || lower.includes("حديقة")) return Mountain;
  return MapPin;
}

const mapEmbedUrl = "https://www.google.com/maps/d/embed?mid=1_placeholder&ehbc=2E312F";
const capeTownMapUrl = "https://www.google.com/maps/@-33.9258,18.4232,11z";

export default function MapPage() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<Hotel[]>({ queryKey: ["/api/hotels"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const [expandedSection, setExpandedSection] = useState<string | null>("hotels");

  const sortedDays = days?.slice().sort((a, b) => a.sortOrder - b.sortOrder).filter(d => d.dayNumber > 0);

  const actsByDay = new Map<number, Activity[]>();
  activities?.forEach(a => {
    const list = actsByDay.get(a.dayId) || [];
    list.push(a);
    actsByDay.set(a.dayId, list);
  });

  const toggleSection = (key: string) => {
    setExpandedSection(expandedSection === key ? null : key);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] pb-24">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-map-title">خريطة الأماكن</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm" data-testid="map-embed">
          <iframe
            src={`https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d800000!2d22.0!3d-33.5!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sza!4v1`}
            width="100%"
            height="250"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="South Africa Map"
          />
          <a
            href="https://www.google.com/maps/@-33.9258,18.4232,8z"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 bg-white py-2.5 text-sm font-medium text-sky-600 hover:bg-sky-50 transition"
            data-testid="open-full-map"
          >
            <Navigation className="w-4 h-4" />
            افتح الخريطة الكاملة
          </a>
        </div>

        <section>
          <button
            onClick={() => toggleSection("hotels")}
            className="w-full flex items-center justify-between py-2"
            data-testid="toggle-hotels-map"
          >
            <div className="flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-amber-500" />
              <p className="text-xs font-bold text-slate-700">الفنادق</p>
              <span className="text-[10px] text-slate-400">{hotels?.length}</span>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === "hotels" ? "rotate-180" : ""}`} />
          </button>
          {expandedSection === "hotels" && (
            <div className="space-y-2 mt-1">
              {hotels?.map(hotel => (
                <div key={hotel.id} className="rounded-xl border border-stone-200 bg-white p-3 flex items-center justify-between" data-testid={`map-hotel-${hotel.id}`}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                      <BedDouble className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{hotel.nameAr}</p>
                      <p className="text-[11px] text-slate-500">{hotel.cityAr} • {hotel.stayStart} → {hotel.stayEnd}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {hotel.mapUrl && (
                      <a href={hotel.mapUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-sky-50 p-2 text-sky-600 hover:bg-sky-100 transition" data-testid={`map-hotel-link-${hotel.id}`}>
                        <Navigation className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {sortedDays?.map(day => {
          const dayActs = (actsByDay.get(day.id) || []).filter(a => a.mapUrl);
          if (dayActs.length === 0) return null;
          const variantLabel = day.variant ? ` (${day.variant})` : "";
          const dayColor = getDayColor(day.dayNumber);
          const sectionKey = `day-${day.id}`;

          return (
            <section key={day.id}>
              <button
                onClick={() => toggleSection(sectionKey)}
                className="w-full flex items-center justify-between py-2"
                data-testid={`toggle-day-${day.dayNumber}-map`}
              >
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${dayColor}`}>يوم {day.dayNumber}{variantLabel}</span>
                  <span className="text-[11px] text-slate-500">{day.dateStr}</span>
                  <span className="text-[10px] text-slate-400">{dayActs.length} مكان</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === sectionKey ? "rotate-180" : ""}`} />
              </button>
              {expandedSection === sectionKey && (
                <div className="space-y-1.5 mt-1">
                  {dayActs.sort((a, b) => a.sortOrder - b.sortOrder).map(act => {
                    const Icon = getCategoryIcon(act.category);
                    return (
                      <a
                        key={act.id}
                        href={act.mapUrl!}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-sky-200 hover:bg-sky-50/30 transition"
                        data-testid={`map-activity-${act.id}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-sky-50 flex items-center justify-center">
                            <Icon className="w-3.5 h-3.5 text-sky-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{act.nameAr}</p>
                            {act.category && <p className="text-[10px] text-slate-400">{act.category}</p>}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </a>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
