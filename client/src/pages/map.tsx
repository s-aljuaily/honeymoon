import { useQuery } from "@tanstack/react-query";
import { MapPin, ExternalLink, Navigation, BedDouble } from "lucide-react";
import type { Day, Hotel, Activity } from "@shared/schema";

function getDayColor(dayNumber: number) {
  if (dayNumber <= 4) return "bg-sky-100 text-sky-700";
  if (dayNumber === 5) return "bg-amber-100 text-amber-700";
  if (dayNumber <= 9) return "bg-emerald-100 text-emerald-700";
  return "bg-violet-100 text-violet-700";
}

export default function MapPage() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<Hotel[]>({ queryKey: ["/api/hotels"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });

  const sortedDays = days?.slice().sort((a, b) => a.sortOrder - b.sortOrder);

  const actsByDay = new Map<number, Activity[]>();
  activities?.forEach(a => {
    const list = actsByDay.get(a.dayId) || [];
    list.push(a);
    actsByDay.set(a.dayId, list);
  });

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] pb-20">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-map-title">خريطة الأماكن</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <section>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#a67c2e] font-semibold mb-2" dir="ltr">Hotels</p>
          <div className="space-y-2">
            {hotels?.map(hotel => (
              <div key={hotel.id} className="rounded-xl border border-stone-200 bg-white p-3 flex items-center justify-between" data-testid={`map-hotel-${hotel.id}`}>
                <div className="flex items-center gap-2.5">
                  <BedDouble className="w-4 h-4 text-amber-500 shrink-0" />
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
        </section>

        {sortedDays?.map(day => {
          const dayActs = (actsByDay.get(day.id) || []).filter(a => a.mapUrl);
          if (dayActs.length === 0) return null;
          const variantLabel = day.variant ? ` (${day.variant})` : "";
          const dayColor = getDayColor(day.dayNumber);

          return (
            <section key={day.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${dayColor}`}>يوم {day.dayNumber}{variantLabel}</span>
                <span className="text-[11px] text-slate-500">{day.dateStr}</span>
              </div>
              <div className="space-y-1.5">
                {dayActs.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                  <a
                    key={act.id}
                    href={act.mapUrl!}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-sky-200 hover:bg-sky-50/30 transition"
                    data-testid={`map-activity-${act.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-slate-800">{act.nameAr}</p>
                        {act.category && <p className="text-[10px] text-slate-400">{act.category}</p>}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
