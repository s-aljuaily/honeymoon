import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useState } from "react";
import {
  MapPin, Plane, BedDouble, Clock, CalendarDays, ChevronDown,
  ExternalLink, Heart, Settings, Star, Moon, Ticket, Navigation,
  CheckCircle2, AlertCircle, Globe
} from "lucide-react";
import type { Day, Hotel as HotelType, Activity, ScheduleItem } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";

const heroImage = "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1600&q=80";

const flights = [
  { id: "go1", leg: "ذهاب", from: "الرياض → الدوحة", time: "20:25 → 21:50", date: "20 أبريل", airline: "Qatar Airways" },
  { id: "go2", leg: "ذهاب", from: "الدوحة → كيب تاون", time: "02:40 → 11:30", date: "21 أبريل", airline: "Qatar Airways" },
  { id: "ret1", leg: "عودة", from: "كيب تاون → الدوحة", time: "13:00 → 23:35", date: "2 مايو", airline: "Qatar Airways" },
  { id: "ret2", leg: "عودة", from: "الدوحة → الرياض", time: "02:10 → 03:40", date: "3 مايو", airline: "Qatar Airways" },
];

function getDayRegionColor(dayNumber: number) {
  if (dayNumber <= 0) return { bg: "bg-rose-500/10", text: "text-rose-600", border: "border-rose-200", dot: "bg-rose-500", region: "الرياض / السفر" };
  if (dayNumber <= 4) return { bg: "bg-sky-500/10", text: "text-sky-600", border: "border-sky-200", dot: "bg-sky-500", region: "كيب تاون" };
  if (dayNumber === 5) return { bg: "bg-amber-500/10", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500", region: "السفاري" };
  if (dayNumber <= 9) return { bg: "bg-emerald-500/10", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500", region: "جاردن روت" };
  return { bg: "bg-violet-500/10", text: "text-violet-600", border: "border-violet-200", dot: "bg-violet-500", region: "كيب تاون" };
}

function getDayLabel(dayNumber: number): string {
  if (dayNumber === -3) return "W";
  if (dayNumber === -2) return "R";
  if (dayNumber === -1) return "P";
  if (dayNumber === 0) return "✈";
  return String(dayNumber);
}

function CountdownBanner() {
  const targetDate = new Date("2026-04-20T00:00:00");
  const now = new Date();
  const diff = targetDate.getTime() - now.getTime();
  const daysLeft = diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
  if (daysLeft <= 0) return null;
  return (
    <div className="flex items-center gap-1.5 text-xs text-white/70" data-testid="countdown-timer">
      <Clock className="w-3.5 h-3.5" />
      <span>باقي <strong className="text-[#e2c36b]">{daysLeft}</strong> يوم</span>
    </div>
  );
}

function DayCard({ day, hotel, activities, scheduleItems, isExpanded, onToggle }: {
  day: Day;
  hotel?: HotelType;
  activities: Activity[];
  scheduleItems: ScheduleItem[];
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const color = getDayRegionColor(day.dayNumber);
  const bookingNeeded = activities.filter(a => a.bookingRequired);
  const bookedCount = bookingNeeded.filter(a => a.bookingStatus === "booked").length;
  const variantLabel = day.variant ? ` (${day.variant === "A" ? "خيار أ - مع القارب" : "خيار ب - بدون قارب"})` : "";

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition-all ${isExpanded ? "border-[#e2c36b]/40 shadow-md" : "border-stone-200 hover:border-stone-300"}`}
      data-testid={`day-card-${day.dayNumber}${day.variant ? `-${day.variant}` : ""}`}
    >
      <button
        onClick={onToggle}
        className="w-full p-4 text-right"
        data-testid={`day-toggle-${day.dayNumber}`}
      >
        <div className="flex items-start gap-3">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold text-sm ${color.bg} ${color.text}`}>
            {getDayLabel(day.dayNumber)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900 leading-tight">{day.titleAr}{variantLabel}</h3>
            </div>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-[11px] text-slate-500">{day.dateStr}</span>
              <span className="text-[11px] text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{day.cityAr}</span>
              {hotel && <span className="text-[11px] text-slate-400 flex items-center gap-1"><BedDouble className="w-3 h-3" />{hotel.nameAr}</span>}
            </div>
            {bookingNeeded.length > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <Ticket className="w-3 h-3 text-amber-500" />
                <span className="text-[11px] text-amber-600">{bookedCount}/{bookingNeeded.length} حجز</span>
              </div>
            )}
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-stone-100 px-4 pb-4">
          {day.summaryAr && (
            <p className="text-xs leading-6 text-slate-600 mt-3 mb-3 pr-14">{day.summaryAr}</p>
          )}

          {scheduleItems.length > 0 && (
            <div className="mb-4">
              <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2 pr-14">الجدول الزمني</p>
              <div className="space-y-1.5 pr-14">
                {scheduleItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => (
                  <div key={item.id} className="flex items-start gap-2 text-xs">
                    <span className="shrink-0 w-20 text-[11px] font-medium text-slate-500 text-left" dir="ltr">{item.timeSlot}</span>
                    <span className="text-slate-700">{item.descriptionAr}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activities.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2 pr-14">الأماكن والأنشطة</p>
              <div className="space-y-2 pr-14">
                {activities.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                  <div key={act.id} className="rounded-xl border border-stone-100 bg-stone-50/50 p-3" data-testid={`activity-card-${act.id}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-800">{act.nameAr}</span>
                          {act.category && <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-200/60 text-slate-500">{act.category}</span>}
                        </div>
                        {act.notes && <p className="text-[11px] text-slate-500 mt-1">{act.notes}</p>}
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
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {act.mapUrl && (
                        <a href={act.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-sky-600 hover:text-sky-700 font-medium" data-testid={`activity-map-${act.id}`}>
                          <MapPin className="w-3 h-3" /> الخريطة
                        </a>
                      )}
                      {act.officialWebsite && (
                        <a href={act.officialWebsite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-700 font-medium">
                          <Globe className="w-3 h-3" /> الموقع
                        </a>
                      )}
                      {act.bookingUrl && (
                        <a href={act.bookingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-amber-600 hover:text-amber-700 font-medium" data-testid={`activity-booking-${act.id}`}>
                          <Ticket className="w-3 h-3" /> احجز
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

export default function Home() {
  const { data: days, isLoading } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allScheduleItems } = useQuery<ScheduleItem[]>({ queryKey: ["/api/schedule-items"] });
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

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
  const setupDays = sortedDays?.filter(d => d.dayNumber <= 0);
  const tripDays = sortedDays?.filter(d => d.dayNumber > 0);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f4ee]">
        <div className="animate-pulse text-[#a67c2e] text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] text-slate-900 pb-20">
      <div className="sticky top-0 z-40 border-b border-white/10 bg-[#13202b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <img src={logoImg} alt="Logo" className="h-7 w-auto invert opacity-80" data-testid="logo-image" />
            <div>
              <p className="text-[9px] uppercase tracking-[0.35em] text-[#e2c36b]" dir="ltr">Honeymoon Trip</p>
              <p className="text-xs font-semibold text-white">سليمان & إسراء</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CountdownBanner />
            <Link href="/admin" className="rounded-full bg-white/10 p-1.5 text-white/50 hover:bg-white/20 hover:text-white transition" data-testid="link-admin">
              <Settings className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <section className="relative overflow-hidden bg-[#13202b]" data-testid="hero-section">
        <div className="absolute inset-0">
          <img src={heroImage} alt="South Africa" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#13202b]/80 via-[#13202b]/60 to-[#f7f4ee]" />
        </div>
        <div className="relative mx-auto max-w-2xl px-4 pb-12 pt-8">
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#e2c36b] mb-2" dir="ltr">South Africa 2026</p>
          <h1 className="text-3xl font-extrabold leading-tight text-white" data-testid="text-trip-title">رحلة شهر العسل</h1>
          <p className="mt-1.5 text-sm text-white/70">جنوب أفريقيا • 20 أبريل – 2 مايو 2026</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-white/60 bg-white/10 rounded-full px-3 py-1"><CalendarDays className="w-3 h-3" /> 12 يوم</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-white/60 bg-white/10 rounded-full px-3 py-1"><BedDouble className="w-3 h-3" /> 4 فنادق</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-white/60 bg-white/10 rounded-full px-3 py-1"><Heart className="w-3 h-3" /> شهر عسل</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 -mt-4">
        <div className="grid grid-cols-4 gap-2 mb-6" data-testid="flights-quick">
          {flights.map(f => (
            <div key={f.id} className="rounded-xl bg-white border border-stone-200 p-2.5 text-center shadow-sm">
              <Plane className={`w-3.5 h-3.5 mx-auto mb-1 ${f.leg === "ذهاب" ? "text-sky-500" : "text-violet-500"}`} />
              <p className="text-[10px] font-medium text-slate-700">{f.from.split(" → ")[0]}</p>
              <p className="text-[10px] text-slate-400">{f.date}</p>
              <p className="text-[10px] font-bold text-slate-800 mt-0.5" dir="ltr">{f.time.split(" → ")[0]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 mb-6">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#a67c2e] font-semibold" dir="ltr">Hotels</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide" data-testid="hotels-scroll">
          {hotels?.map(hotel => (
            <div key={hotel.id} className="shrink-0 w-56 rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm" data-testid={`hotel-card-${hotel.id}`}>
              <div className="h-24 overflow-hidden">
                <img src={hotel.imageUrl || heroImage} alt={hotel.name} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-2.5">
                <p className="text-xs font-bold text-slate-800 truncate">{hotel.nameAr}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{hotel.cityAr}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  {hotel.nights && <span className="text-[10px] bg-sky-50 text-sky-700 px-1.5 py-0.5 rounded-full">{hotel.nights} ليالي</span>}
                  <span className="text-[10px] text-slate-400">{hotel.stayStart}</span>
                </div>
                <div className="flex gap-1 mt-2">
                  {hotel.mapUrl && <a href={hotel.mapUrl} target="_blank" rel="noreferrer" className="text-[10px] text-sky-600 hover:underline flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" />خريطة</a>}
                  {hotel.officialWebsite && <a href={hotel.officialWebsite} target="_blank" rel="noreferrer" className="text-[10px] text-slate-500 hover:underline flex items-center gap-0.5"><ExternalLink className="w-2.5 h-2.5" />موقع</a>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {setupDays && setupDays.length > 0 && (
        <section className="mx-auto max-w-2xl px-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#a67c2e] font-semibold mb-0.5" dir="ltr">Pre-Trip</p>
              <h2 className="text-lg font-bold text-slate-900" data-testid="text-pretrip-title">قبل الرحلة</h2>
            </div>
            <span className="text-xs text-slate-500">{setupDays.length} أيام</span>
          </div>
          <div className="space-y-2.5" data-testid="setup-days-list">
            {setupDays.map(day => (
              <DayCard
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
        </section>
      )}

      <section className="mx-auto max-w-2xl px-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#a67c2e] font-semibold mb-0.5" dir="ltr">Daily Itinerary</p>
            <h2 className="text-lg font-bold text-slate-900" data-testid="text-itinerary-title">البرنامج اليومي</h2>
          </div>
          <span className="text-xs text-slate-500">{tripDays?.length} يوم</span>
        </div>

        <div className="space-y-2.5" data-testid="days-list">
          {tripDays?.map(day => (
            <DayCard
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
      </section>
    </div>
  );
}
