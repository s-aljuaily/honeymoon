import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import {
  MapPin, Plane, BedDouble, Clock, CalendarDays, ChevronDown,
  ExternalLink, Heart, Settings, Ticket, Globe, Building2, Route,
  CheckCircle2, AlertTriangle, Compass, Calendar, ChevronLeft, Check
} from "lucide-react";
import type { Day, Hotel as HotelType, Activity, Restaurant, ScheduleItem } from "@shared/schema";

interface DayStats {
  dayId: number;
  dayNumber: number;
  dateStr: string;
  cityAr: string;
  activityCount: number;
  restaurantCount: number;
  coffeeCount: number;
  scheduleItemCount: number;
  completedCount: number;
  totalCount: number;
}
import logoImg from "@assets/Sulaiman_and_Esraa-v02-02_1773658239497.png";

const heroImage = "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1600&q=80";

const flights = [
  { id: "go1", leg: "ذهاب", from: "الرياض", to: "الدوحة", time: "20:25", date: "20 أبريل", airline: "Qatar Airways" },
  { id: "go2", leg: "ذهاب", from: "الدوحة", to: "كيب تاون", time: "02:40", date: "21 أبريل", airline: "Qatar Airways" },
  { id: "ret1", leg: "عودة", from: "كيب تاون", to: "الدوحة", time: "13:00", date: "2 مايو", airline: "Qatar Airways" },
  { id: "ret2", leg: "عودة", from: "الدوحة", to: "الرياض", time: "02:10", date: "3 مايو", airline: "Qatar Airways" },
];

function getDayRegionColor(dayNumber: number) {
  if (dayNumber <= 0) return { bg: "bg-rose-500/10", text: "text-rose-600" };
  if (dayNumber <= 4) return { bg: "bg-sky-500/10", text: "text-sky-600" };
  if (dayNumber === 5) return { bg: "bg-amber-500/10", text: "text-amber-700" };
  if (dayNumber <= 9) return { bg: "bg-emerald-500/10", text: "text-emerald-700" };
  return { bg: "bg-violet-500/10", text: "text-violet-600" };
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

function DayCard({ day, hotel, activities, scheduleItems, isExpanded, onToggle, stats }: {
  day: Day;
  hotel?: HotelType;
  activities: Activity[];
  scheduleItems: ScheduleItem[];
  isExpanded: boolean;
  onToggle: () => void;
  stats?: DayStats;
}) {
  const toggleScheduleComplete = useMutation({
    mutationFn: async ({ id, completed }: { id: number; completed: boolean }) => {
      await apiRequest("PATCH", `/api/schedule-items/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
    },
  });

  const toggleActivityComplete = useMutation({
    mutationFn: async ({ id, completed }: { id: number; completed: boolean }) => {
      await apiRequest("PATCH", `/api/activities/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
    },
  });

  const color = getDayRegionColor(day.dayNumber);
  const bookingNeeded = activities.filter(a => a.bookingRequired);
  const bookedCount = bookingNeeded.filter(a => a.bookingStatus === "booked").length;
  const variantLabel = day.variant ? ` (${day.variant === "A" ? "خيار أ - مع القارب" : "خيار ب - بدون قارب"})` : "";

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition-all ${isExpanded ? "border-[#e2c36b]/40 shadow-md" : "border-stone-200 hover:border-stone-300"}`}
      data-testid={`day-card-${day.dayNumber}${day.variant ? `-${day.variant}` : ""}`}
    >
      <button onClick={onToggle} className="w-full p-4 text-right" data-testid={`day-toggle-${day.dayNumber}`}>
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
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              {bookingNeeded.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Ticket className="w-3 h-3 text-amber-500" />
                  <span className="text-[11px] text-amber-600">{bookedCount}/{bookingNeeded.length} حجز</span>
                </div>
              )}
              {stats && stats.totalCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3 h-3 ${stats.completedCount === stats.totalCount ? "text-green-500" : "text-slate-400"}`} />
                  <span className={`text-[11px] ${stats.completedCount === stats.totalCount ? "text-green-600 font-medium" : "text-slate-500"}`}>{stats.completedCount}/{stats.totalCount} منجز</span>
                </div>
              )}
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-stone-100 px-4 pb-4">
          {day.summaryAr && (
            <p className="text-xs leading-6 text-slate-600 mt-3 mb-3">{day.summaryAr}</p>
          )}

          {scheduleItems.length > 0 && (
            <div className="mb-4">
              <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2">الجدول الزمني</p>
              <div className="space-y-1.5">
                {scheduleItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => (
                  <div key={item.id} className="flex items-center gap-2 text-xs">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleScheduleComplete.mutate({ id: item.id, completed: !item.completed }); }}
                      className={`shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition ${item.completed ? "bg-green-500 border-green-500 text-white" : "border-gray-300 hover:border-green-400"}`}
                      data-testid={`toggle-schedule-${item.id}`}
                    >
                      {item.completed && <Check className="w-2.5 h-2.5" />}
                    </button>
                    <span className="shrink-0 w-16 text-[11px] font-medium text-slate-500 text-left" dir="ltr">{item.timeSlot}</span>
                    {item.mapUrl ? (
                      <a href={item.mapUrl} target="_blank" rel="noreferrer" className={`flex items-center gap-1 ${item.completed ? "line-through text-slate-400" : "text-sky-700 hover:text-sky-800 underline decoration-sky-300 underline-offset-2"}`} data-testid={`schedule-link-${item.id}`}>
                        <MapPin className="w-3 h-3 shrink-0 text-sky-500" />
                        {item.descriptionAr}
                      </a>
                    ) : (
                      <span className={item.completed ? "line-through text-slate-400" : "text-slate-700"}>{item.descriptionAr}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activities.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2">الأماكن والأنشطة</p>
              <div className="space-y-2">
                {activities.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                  <div key={act.id} className={`rounded-xl border p-3 transition ${act.completed ? "border-green-200 bg-green-50/30" : "border-stone-100 bg-stone-50/50"}`} data-testid={`activity-card-${act.id}`}>
                    <div className="flex items-start gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleActivityComplete.mutate({ id: act.id, completed: !act.completed }); }}
                        className={`shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${act.completed ? "bg-green-500 border-green-500 text-white" : "border-gray-300 hover:border-green-400"}`}
                        data-testid={`toggle-activity-${act.id}`}
                      >
                        {act.completed && <Check className="w-3 h-3" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {act.mapUrl ? (
                            <a href={act.mapUrl} target="_blank" rel="noreferrer" className={`text-sm font-semibold flex items-center gap-1 ${act.completed ? "line-through text-slate-400" : "text-sky-700 hover:text-sky-800 underline decoration-sky-300 underline-offset-2"}`} data-testid={`activity-name-link-${act.id}`}>
                              <MapPin className="w-3 h-3 shrink-0 text-sky-500" />
                              {act.nameAr}
                            </a>
                          ) : (
                            <span className={`text-sm font-semibold ${act.completed ? "line-through text-slate-400" : "text-slate-800"}`}>{act.nameAr}</span>
                          )}
                          {act.category && <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-200/60 text-slate-500">{act.category}</span>}
                        </div>
                        {act.notes && <p className={`text-[11px] mt-1 ${act.completed ? "text-slate-400" : "text-slate-500"}`}>{act.notes}</p>}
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
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap mr-7">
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
  const { data: allRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const { data: allScheduleItems } = useQuery<ScheduleItem[]>({ queryKey: ["/api/schedule-items"] });
  const { data: dayStats } = useQuery<DayStats[]>({ queryKey: ["/api/stats/days"] });
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [, navigate] = useLocation();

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

  const statsMap = new Map<number, DayStats>();
  dayStats?.forEach(s => statsMap.set(s.dayId, s));

  const sortedDays = days?.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  const setupDays = sortedDays?.filter(d => d.dayNumber <= 0);
  const tripDays = sortedDays?.filter(d => d.dayNumber > 0);
  const uniqueCities = new Set(tripDays?.map(d => d.cityAr));

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f4ee]">
        <div className="animate-pulse text-[#a67c2e] text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] text-slate-900 pb-24">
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
          <img src={heroImage} alt="South Africa" className="h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#13202b]/80 via-[#13202b]/40 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-2xl px-4 pt-10 pb-12 text-right">
          <span className="inline-block text-[10px] uppercase tracking-[0.4em] text-[#e2c36b] border border-[#e2c36b]/40 rounded-full px-3 py-1 mb-4">South Africa 2026</span>
          <h1 className="text-3xl font-extrabold leading-tight text-white mb-2" data-testid="text-trip-title">رحلة شهر العسل</h1>
          <p className="text-sm text-white/60">جنوب أفريقيا • 20 أبريل – 2 مايو 2026</p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 mt-4 mb-5" data-testid="trip-stats">
        <div className="grid grid-cols-4 gap-2">
          <div className="rounded-xl bg-white border border-stone-200 p-3 text-center shadow-sm">
            <CalendarDays className="w-4 h-4 mx-auto mb-1 text-sky-500" />
            <p className="text-lg font-bold text-slate-800">12</p>
            <p className="text-[10px] text-slate-500">يوم</p>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 text-center shadow-sm">
            <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-green-500" />
            <p className="text-lg font-bold text-slate-800">
              {dayStats ? dayStats.reduce((sum, s) => sum + s.completedCount, 0) : 0}
            </p>
            <p className="text-[10px] text-slate-500">إنجاز</p>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 text-center shadow-sm">
            <Building2 className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
            <p className="text-lg font-bold text-slate-800">{uniqueCities.size}</p>
            <p className="text-[10px] text-slate-500">مدن</p>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 text-center shadow-sm">
            <Heart className="w-4 h-4 mx-auto mb-1 text-rose-500" />
            <p className="text-lg font-bold text-slate-800">∞</p>
            <p className="text-[10px] text-slate-500">ذكريات</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 mb-5" data-testid="info-dashboard">
        <div className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-stone-100 flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#13202b] flex items-center justify-center">
              <Compass className="w-3.5 h-3.5 text-[#e2c36b]" />
            </div>
            <p className="text-sm font-bold text-slate-800">لوحة المتابعة</p>
          </div>
          <div className="divide-y divide-stone-50">
            {(() => {
              const pendingHighPriority = allActivities?.filter(a => a.bookingRequired && a.bookingStatus !== "booked" && a.priority === "high") || [];
              const mediumActivities = allActivities?.filter(a => a.priority === "medium" && !a.completed).slice(0, 3) || [];
              const underfilledDays = dayStats?.filter(s => s.dayNumber > 0 && s.activityCount < 3) || [];
              const dayMap = new Map<number, Day>();
              days?.forEach(d => dayMap.set(d.id, d));

              return (
                <>
                  <div onClick={() => navigate("/bookings")} className="hover:bg-stone-50/50 transition-colors cursor-pointer" role="button" data-testid="link-pending-bookings">
                    <div className="px-4 py-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          حجوزات عالية الأولوية معلقة
                        </p>
                        <ChevronLeft className="w-3.5 h-3.5 text-slate-300" />
                      </div>
                      {pendingHighPriority.length === 0 ? (
                        <p className="text-xs text-slate-400">لا توجد حجوزات معلقة ✓</p>
                      ) : (
                        <div className="space-y-1.5">
                          {pendingHighPriority.map(act => (
                            <div key={act.id} className="flex items-center justify-between gap-2" data-testid={`pending-booking-${act.id}`}>
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                                <span className="text-xs text-slate-700 font-medium">{act.nameAr}</span>
                              </div>
                              {act.bookingUrl && (
                                <a href={act.bookingUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="shrink-0 flex items-center gap-1 text-[11px] text-amber-600 hover:text-amber-700 font-medium">
                                  <ExternalLink className="w-3 h-3" />
                                  احجز
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="hover:bg-stone-50/50 transition-colors" data-testid="link-medium-activities">
                    <div className="px-4 py-3">
                      <div className="flex items-center justify-between mb-2 cursor-pointer" onClick={() => navigate("/itinerary")}>
                        <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold flex items-center gap-1">
                          <Compass className="w-3 h-3" />
                          فعاليات متوسطة مهمة
                        </p>
                        <ChevronLeft className="w-3.5 h-3.5 text-slate-300" />
                      </div>
                      {mediumActivities.length === 0 ? (
                        <p className="text-xs text-slate-400 cursor-pointer" onClick={() => navigate("/itinerary")}>جميع الفعاليات مكتملة ✓</p>
                      ) : (
                        <div className="space-y-1.5">
                          {mediumActivities.map(act => {
                            const day = dayMap.get(act.dayId);
                            return (
                              <div key={act.id} className="flex items-center gap-2 cursor-pointer hover:bg-stone-100 rounded-lg px-1 py-0.5 -mx-1 transition" onClick={() => navigate(day ? `/itinerary?day=${day.dayNumber}` : "/itinerary")} data-testid={`medium-activity-${act.id}`}>
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                <span className="text-xs text-slate-700 flex-1">{act.nameAr}</span>
                                {day && <span className="text-[10px] text-slate-400 shrink-0">يوم {day.dayNumber}</span>}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="hover:bg-stone-50/50 transition-colors" data-testid="link-underfilled-days">
                    <div className="px-4 py-3">
                      <div className="flex items-center justify-between mb-2 cursor-pointer" onClick={() => navigate("/itinerary")}>
                        <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          أيام تحتاج تعبئة
                        </p>
                        <ChevronLeft className="w-3.5 h-3.5 text-slate-300" />
                      </div>
                      {underfilledDays.length === 0 ? (
                        <p className="text-xs text-slate-400 cursor-pointer" onClick={() => navigate("/itinerary")}>جميع الأيام ممتلئة ✓</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {underfilledDays.map(s => (
                            <div key={s.dayId} className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1 cursor-pointer hover:bg-red-100 transition" onClick={() => navigate(`/itinerary?day=${s.dayNumber}`)} data-testid={`underfilled-day-${s.dayNumber}`}>
                              <span className="text-xs font-bold text-red-600">يوم {s.dayNumber}</span>
                              <span className="text-[10px] text-red-500">{s.cityAr}</span>
                              <span className="text-[10px] text-red-400">({s.activityCount}/3)</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 mb-6" data-testid="travel-accommodation">
        <div className="flex items-center gap-2 mb-3">
          <Route className="w-4 h-4 text-[#a67c2e]" />
          <p className="text-sm font-bold text-slate-800">الطيران والإقامة</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden mb-3">
          <div className="flex items-center gap-2.5 px-4 py-3 bg-indigo-50/50 border-b border-stone-100">
            <Plane className="w-4 h-4 text-indigo-500" />
            <p className="text-sm font-bold text-indigo-900">Qatar Airways</p>
          </div>
          <div className="divide-y divide-stone-50">
            {flights.map(f => (
              <div key={f.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${f.leg === "ذهاب" ? "bg-sky-100 text-sky-700" : "bg-violet-100 text-violet-700"}`}>{f.leg}</span>
                <div className="flex-1 flex items-center gap-1.5 text-xs text-slate-700">
                  <span>{f.from}</span>
                  <Plane className="w-3 h-3 text-slate-300 rotate-[-90deg]" />
                  <span>{f.to}</span>
                </div>
                <div className="text-left" dir="ltr">
                  <p className="text-xs font-bold text-slate-800">{f.time}</p>
                  <p className="text-[10px] text-slate-400">{f.date}</p>
                </div>
              </div>
            ))}
          </div>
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
              <h2 className="text-base font-bold text-slate-900" data-testid="text-pretrip-title">قبل الرحلة</h2>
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
                stats={statsMap.get(day.id)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-2xl px-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#a67c2e] font-semibold mb-0.5" dir="ltr">Daily Itinerary</p>
            <h2 className="text-base font-bold text-slate-900" data-testid="text-itinerary-title">البرنامج اليومي</h2>
          </div>
          <Link href="/itinerary" className="text-xs text-[#a67c2e] hover:underline" data-testid="link-full-itinerary">عرض التفاصيل</Link>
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
              stats={statsMap.get(day.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
