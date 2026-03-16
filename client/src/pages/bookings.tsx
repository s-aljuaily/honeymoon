import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Ticket, CheckCircle2, ExternalLink, Globe, Navigation,
  Clock, AlertCircle, MapPin, CalendarDays
} from "lucide-react";
import type { Day, Activity } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface BookingItem {
  id: number;
  nameAr: string;
  category: string | null;
  dayId: number;
  dayNumber: number;
  dateStr: string;
  cityAr: string;
  variant: string | null;
  bookingStatus: string | null;
  bookingUrl: string | null;
  mapUrl: string | null;
  officialWebsite: string | null;
  notes: string | null;
}

const statusStyles: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  none: { label: "لم يُحجز", bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  pending: { label: "انتظار", bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  booked: { label: "تم الحجز", bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
};

function getDayColor(dayNumber: number) {
  if (dayNumber <= 0) return "bg-rose-100 text-rose-700";
  if (dayNumber <= 4) return "bg-sky-100 text-sky-700";
  if (dayNumber === 5) return "bg-amber-100 text-amber-700";
  if (dayNumber <= 9) return "bg-emerald-100 text-emerald-700";
  return "bg-violet-100 text-violet-700";
}

function StatusSelect({ item }: { item: BookingItem }) {
  const currentStatus = item.bookingStatus || "none";
  const style = statusStyles[currentStatus] || statusStyles.none;

  const updateStatus = useMutation({
    mutationFn: async (newStatus: string) => {
      await apiRequest("PATCH", `/api/activities/${item.id}`, { bookingStatus: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
  });

  return (
    <select
      value={currentStatus}
      onChange={(e) => updateStatus.mutate(e.target.value)}
      disabled={updateStatus.isPending}
      className={`text-[11px] font-medium rounded-lg border-0 px-2 py-1 ${style.bg} ${style.text} cursor-pointer focus:ring-1 focus:ring-[#e2c36b]`}
      data-testid={`booking-status-${item.id}`}
    >
      <option value="none">لم يُحجز</option>
      <option value="pending">انتظار</option>
      <option value="booked">تم الحجز</option>
    </select>
  );
}

export default function Bookings() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });

  const bookingItems: BookingItem[] = [];
  if (days && activities) {
    const dayMap = new Map(days.map(d => [d.id, d]));
    activities.filter(a => a.bookingRequired).forEach(a => {
      const day = dayMap.get(a.dayId);
      if (day) {
        bookingItems.push({
          id: a.id, nameAr: a.nameAr, category: a.category,
          dayId: day.id, dayNumber: day.dayNumber, dateStr: day.dateStr,
          cityAr: day.cityAr, variant: day.variant,
          bookingStatus: a.bookingStatus, bookingUrl: a.bookingUrl,
          mapUrl: a.mapUrl, officialWebsite: a.officialWebsite, notes: a.notes,
        });
      }
    });
  }
  bookingItems.sort((a, b) => a.dayNumber - b.dayNumber);

  const groupedByDay = new Map<string, BookingItem[]>();
  bookingItems.forEach(item => {
    const key = `${item.dayNumber}${item.variant ? `-${item.variant}` : ""}`;
    const list = groupedByDay.get(key) || [];
    list.push(item);
    groupedByDay.set(key, list);
  });

  const booked = bookingItems.filter(i => i.bookingStatus === "booked").length;
  const pending = bookingItems.filter(i => i.bookingStatus === "pending").length;
  const notBooked = bookingItems.filter(i => !i.bookingStatus || i.bookingStatus === "none").length;
  const total = bookingItems.length;
  const pct = total > 0 ? Math.round((booked / total) * 100) : 0;

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] pb-24">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <Ticket className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-bookings-title">الحجوزات</h1>
          <span className="text-xs text-white/40 mr-auto">{booked}/{total} مكتمل</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {total > 0 && (
          <>
            <div className="grid grid-cols-3 gap-2" data-testid="booking-summary">
              <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-center">
                <CheckCircle2 className="w-4 h-4 text-green-600 mx-auto mb-0.5" />
                <p className="text-xl font-bold text-green-700" data-testid="stat-booked-count">{booked}</p>
                <p className="text-[10px] text-green-600">مؤكد</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
                <Clock className="w-4 h-4 text-amber-600 mx-auto mb-0.5" />
                <p className="text-xl font-bold text-amber-700" data-testid="stat-pending-count">{pending}</p>
                <p className="text-[10px] text-amber-600">انتظار</p>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-center">
                <AlertCircle className="w-4 h-4 text-red-500 mx-auto mb-0.5" />
                <p className="text-xl font-bold text-red-600" data-testid="stat-notbooked-count">{notBooked}</p>
                <p className="text-[10px] text-red-500">لم يُحجز</p>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-3" data-testid="booking-progress">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-600">تقدم الحجوزات</span>
                <span className="text-sm font-bold text-slate-800">{pct}%</span>
              </div>
              <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-l from-green-500 to-emerald-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </>
        )}

        <div className="space-y-4" data-testid="bookings-list">
          {Array.from(groupedByDay.entries()).map(([dayKey, items]) => {
            const first = items[0];
            const dayColor = getDayColor(first.dayNumber);
            const variantLabel = first.variant ? ` (${first.variant})` : "";
            const allBooked = items.every(i => i.bookingStatus === "booked");
            const dayBookedCount = items.filter(i => i.bookingStatus === "booked").length;

            return (
              <section key={dayKey} data-testid={`booking-day-${dayKey}`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${dayColor}`}>
                    يوم {first.dayNumber}{variantLabel}
                  </span>
                  <span className="text-[11px] text-slate-500">{first.dateStr}</span>
                  <span className="text-[11px] text-slate-400">• {first.cityAr}</span>
                  <span className="mr-auto text-[10px] text-slate-400">
                    {allBooked ? (
                      <span className="text-green-600 flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" /> مكتمل</span>
                    ) : (
                      `${dayBookedCount}/${items.length}`
                    )}
                  </span>
                </div>
                <div className="space-y-2">
                  {items.map(item => {
                    const status = item.bookingStatus || "none";
                    const style = statusStyles[status] || statusStyles.none;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-stone-200 bg-white p-3.5"
                        data-testid={`booking-row-${item.id}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
                              <span className="text-sm font-semibold text-slate-800" data-testid={`text-booking-name-${item.id}`}>{item.nameAr}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 mr-4 flex-wrap">
                              {item.category && <span className="text-[10px] bg-stone-100 text-slate-500 px-1.5 py-0.5 rounded-full">{item.category}</span>}
                            </div>
                            {item.notes && <p className="text-[10px] text-slate-500 mt-1 mr-4">{item.notes}</p>}
                          </div>
                          <StatusSelect item={item} />
                        </div>
                        <div className="flex items-center gap-2 mr-4 flex-wrap">
                          {item.bookingUrl && (
                            <a href={item.bookingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-amber-600 hover:text-amber-700 font-medium bg-amber-50 px-2 py-1 rounded-lg" data-testid={`booking-url-${item.id}`}>
                              <Ticket className="w-3 h-3" /> احجز الآن
                            </a>
                          )}
                          {item.officialWebsite && (
                            <a href={item.officialWebsite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-700 bg-stone-50 px-2 py-1 rounded-lg">
                              <Globe className="w-3 h-3" /> الموقع
                            </a>
                          )}
                          {item.mapUrl && (
                            <a href={item.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-sky-600 hover:text-sky-700 bg-sky-50 px-2 py-1 rounded-lg">
                              <MapPin className="w-3 h-3" /> الخريطة
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {total === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Ticket className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-base mb-1">لا توجد حجوزات مطلوبة</p>
            <p className="text-sm text-slate-400">جميع الأنشطة لا تتطلب حجز مسبق</p>
          </div>
        )}
      </div>
    </div>
  );
}
