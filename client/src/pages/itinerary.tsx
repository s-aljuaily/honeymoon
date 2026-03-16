import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  MapPin, BedDouble, ChevronDown, Ticket, Globe, Clock,
  Filter, CalendarDays
} from "lucide-react";
import type { Day, Hotel as HotelType, Activity, ScheduleItem } from "@shared/schema";

function getDayRegionColor(dayNumber: number) {
  if (dayNumber <= 0) return { bg: "bg-rose-500/10", text: "text-rose-600", badge: "bg-rose-100 text-rose-700" };
  if (dayNumber <= 4) return { bg: "bg-sky-500/10", text: "text-sky-600", badge: "bg-sky-100 text-sky-700" };
  if (dayNumber === 5) return { bg: "bg-amber-500/10", text: "text-amber-700", badge: "bg-amber-100 text-amber-700" };
  if (dayNumber <= 9) return { bg: "bg-emerald-500/10", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700" };
  return { bg: "bg-violet-500/10", text: "text-violet-600", badge: "bg-violet-100 text-violet-700" };
}

function getDayLabel(dayNumber: number): string {
  if (dayNumber === -3) return "W";
  if (dayNumber === -2) return "R";
  if (dayNumber === -1) return "P";
  if (dayNumber === 0) return "✈";
  return String(dayNumber);
}

const regionFilters = [
  { key: "all", label: "الكل" },
  { key: "riyadh", label: "الرياض" },
  { key: "cape-town", label: "كيب تاون" },
  { key: "safari", label: "السفاري" },
  { key: "garden-route", label: "جاردن روت" },
];

function getRegionKey(day: Day): string {
  if (day.dayNumber <= 0) return "riyadh";
  const city = day.city.toLowerCase();
  if (city.includes("mossel bay") || day.dayNumber === 5) return "safari";
  if (city.includes("garden route") || city.includes("wilderness") || city.includes("knysna") || city.includes("plettenberg") || city.includes("sedgefield")) return "garden-route";
  if (city.includes("cape town") || city.includes("hermanus")) return "cape-town";
  if (day.dayNumber >= 10) return "cape-town";
  return "cape-town";
}

function DetailedDayCard({ day, hotel, activities, scheduleItems, isExpanded, onToggle }: {
  day: Day;
  hotel?: HotelType;
  activities: Activity[];
  scheduleItems: ScheduleItem[];
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const color = getDayRegionColor(day.dayNumber);
  const variantLabel = day.variant ? (day.variant === "A" ? " — خيار أ (مع القارب)" : " — خيار ب (بدون قارب)") : "";

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition-all ${isExpanded ? "border-[#e2c36b]/40 shadow-md" : "border-stone-200"}`}
      data-testid={`itinerary-day-${day.dayNumber}${day.variant ? `-${day.variant}` : ""}`}
    >
      <button onClick={onToggle} className="w-full p-4 text-right" data-testid={`itinerary-toggle-${day.dayNumber}`}>
        <div className="flex items-start gap-3">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold text-base ${color.bg} ${color.text}`}>
            {getDayLabel(day.dayNumber)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-900 leading-tight">{day.titleAr}{variantLabel}</h3>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-xs text-slate-500 flex items-center gap-1"><CalendarDays className="w-3 h-3" />{day.dateStr}</span>
              <span className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{day.cityAr}</span>
              {hotel && <span className="text-xs text-slate-400 flex items-center gap-1"><BedDouble className="w-3 h-3" />{hotel.nameAr}</span>}
            </div>
            {day.summaryAr && <p className="text-xs text-slate-500 mt-2 leading-relaxed">{day.summaryAr}</p>}
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-stone-100 px-4 pb-5">
          {scheduleItems.length > 0 && (
            <div className="mt-4 mb-5">
              <p className="text-[11px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> الجدول الزمني
              </p>
              <div className="space-y-2 relative mr-4">
                <div className="absolute right-0 top-2 bottom-2 w-0.5 bg-stone-100 rounded-full" />
                {scheduleItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => (
                  <div key={item.id} className="flex items-start gap-3 relative" data-testid={`schedule-${item.id}`}>
                    <div className="absolute right-[-3px] top-1.5 w-2 h-2 rounded-full bg-[#e2c36b] border-2 border-white z-10" />
                    <span className="shrink-0 w-24 text-xs font-medium text-slate-500 text-left pr-4" dir="ltr">{item.timeSlot}</span>
                    <span className="text-sm text-slate-700">{item.descriptionAr}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activities.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> الأماكن والأنشطة
              </p>
              <div className="space-y-2.5">
                {activities.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                  <div key={act.id} className="rounded-xl border border-stone-100 bg-stone-50/50 p-3.5" data-testid={`itinerary-activity-${act.id}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-800">{act.nameAr}</span>
                          {act.category && <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-200/60 text-slate-500">{act.category}</span>}
                        </div>
                        {act.notes && <p className="text-xs text-slate-500 mt-1">{act.notes}</p>}
                      </div>
                      {act.bookingRequired && (
                        <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          act.bookingStatus === "booked" ? "bg-green-100 text-green-700" :
                          act.bookingStatus === "pending" ? "bg-amber-100 text-amber-700" :
                          "bg-red-50 text-red-600"
                        }`}>
                          {act.bookingStatus === "booked" ? "محجوز" : act.bookingStatus === "pending" ? "انتظار" : "يحتاج حجز"}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                      {act.mapUrl && (
                        <a href={act.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-700 font-medium bg-sky-50 px-2 py-1 rounded-lg" data-testid={`itinerary-map-${act.id}`}>
                          <MapPin className="w-3 h-3" /> الخريطة
                        </a>
                      )}
                      {act.officialWebsite && (
                        <a href={act.officialWebsite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 font-medium bg-stone-100 px-2 py-1 rounded-lg">
                          <Globe className="w-3 h-3" /> الموقع
                        </a>
                      )}
                      {act.bookingUrl && (
                        <a href={act.bookingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium bg-amber-50 px-2 py-1 rounded-lg" data-testid={`itinerary-book-${act.id}`}>
                          <Ticket className="w-3 h-3" /> احجز الآن
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Itinerary() {
  const { data: days, isLoading } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allScheduleItems } = useQuery<ScheduleItem[]>({ queryKey: ["/api/schedule-items"] });
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [regionFilter, setRegionFilter] = useState("all");

  const hotelMap = new Map<number, HotelType>();
  hotels?.forEach(h => hotelMap.set(h.id, h));

  const actsByDay = new Map<number, Activity[]>();
  allActivities?.forEach(a => {
    const list = actsByDay.get(a.dayId) || [];
    list.push(a);
    actsByDay.set(a.dayId, list);
  });

  const schedByDay = new Map<number, ScheduleItem[]>();
  allScheduleItems?.forEach(s => {
    const list = schedByDay.get(s.dayId) || [];
    list.push(s);
    schedByDay.set(s.dayId, list);
  });

  const sortedDays = days?.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  const filteredDays = regionFilter === "all"
    ? sortedDays
    : sortedDays?.filter(d => getRegionKey(d) === regionFilter);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f4ee]">
        <div className="animate-pulse text-[#a67c2e] text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] text-slate-900 pb-24">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-itinerary-page-title">البرنامج التفصيلي</h1>
          <span className="text-xs text-white/40 mr-auto">{filteredDays?.length} يوم</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1 scrollbar-hide" data-testid="region-filter">
          {regionFilters.map(f => (
            <button
              key={f.key}
              onClick={() => setRegionFilter(f.key)}
              className={`shrink-0 text-xs font-medium px-3.5 py-1.5 rounded-full transition-all ${
                regionFilter === f.key
                  ? "bg-[#13202b] text-[#e2c36b] shadow-sm"
                  : "bg-white border border-stone-200 text-slate-600 hover:border-stone-300"
              }`}
              data-testid={`filter-${f.key}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-3" data-testid="itinerary-days-list">
          {filteredDays?.map(day => (
            <DetailedDayCard
              key={day.id}
              day={day}
              hotel={day.hotelId ? hotelMap.get(day.hotelId) : undefined}
              activities={actsByDay.get(day.id) || []}
              scheduleItems={schedByDay.get(day.id) || []}
              isExpanded={expandedDay === day.id}
              onToggle={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
