import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import {
  MapPin, BedDouble, ChevronDown, Ticket, Globe, Clock,
  CalendarDays, Plus, Pencil, Trash2, Save, X, Settings, Check, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Day, Hotel as HotelType, Activity, ScheduleItem } from "@shared/schema";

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

function getDayRegionColor(dayNumber: number) {
  if (dayNumber <= 0) return { bg: "bg-rose-500/10", text: "text-rose-600", badge: "bg-rose-100 text-rose-700" };
  if (dayNumber <= 4) return { bg: "bg-sky-500/10", text: "text-sky-600", badge: "bg-sky-100 text-sky-700" };
  if (dayNumber === 5) return { bg: "bg-amber-500/10", text: "text-amber-700", badge: "bg-amber-100 text-amber-700" };
  if (dayNumber <= 9) return { bg: "bg-emerald-500/10", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700" };
  return { bg: "bg-violet-500/10", text: "text-violet-600", badge: "bg-violet-100 text-violet-700" };
}

function getDayLabel(dayNumber: number): string {
  if (dayNumber === -3) return "W";
  if (dayNumber === -2) return "-2";
  if (dayNumber === -1) return "-1";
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

function getTodayDayNumber(): number | null {
  const tripStart = new Date("2026-04-20T00:00:00");
  const tripEnd = new Date("2026-05-02T23:59:59");
  const now = new Date();
  if (now < tripStart || now > tripEnd) return null;
  const diff = Math.floor((now.getTime() - tripStart.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

function InlineScheduleEditor({ day }: { day: Day }) {
  const { data: scheduleItems } = useQuery<ScheduleItem[]>({
    queryKey: ["/api/days", day.id, "schedule-items"],
    queryFn: async () => { const res = await fetch(`/api/days/${day.id}/schedule-items`); return res.json(); }
  });
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ timeSlot: "", descriptionAr: "", mapUrl: "" });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ timeSlot: "", descriptionAr: "", sortOrder: 0, mapUrl: "" });

  const createItem = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/schedule-items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", day.id, "schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      setShowAdd(false);
      setAddForm({ timeSlot: "", descriptionAr: "", mapUrl: "" });
      toast({ title: "تمت الإضافة" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/schedule-items/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", day.id, "schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      setEditingId(null);
      toast({ title: "تم التعديل" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/schedule-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", day.id, "schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      toast({ title: "تم الحذف" });
    },
  });

  const sorted = scheduleItems?.slice().sort((a, b) => a.sortOrder - b.sortOrder) || [];

  return (
    <div className="mt-4 space-y-2" data-testid={`schedule-editor-day-${day.id}`}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-widest text-[#a67c2e] font-semibold flex items-center gap-1.5">
          <Settings className="w-3.5 h-3.5" /> تعديل الجدول الزمني
        </p>
        <Button size="sm" variant="outline" onClick={() => setShowAdd(true)} className="text-xs h-7 gap-1" data-testid={`add-schedule-itinerary-${day.id}`}>
          <Plus className="w-3 h-3" /> إضافة
        </Button>
      </div>

      {sorted.map(item => (
        <div key={item.id}>
          {editingId === item.id ? (
            <div className="border border-[#e2c36b]/40 rounded-xl p-2.5 bg-white space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <Input placeholder="08:00 AM" value={editForm.timeSlot} onChange={(e) => setEditForm(p => ({ ...p, timeSlot: e.target.value }))} className="text-xs" dir="ltr" data-testid={`edit-sched-time-${item.id}`} />
                <Input placeholder="الوصف" value={editForm.descriptionAr} onChange={(e) => setEditForm(p => ({ ...p, descriptionAr: e.target.value }))} className="text-xs col-span-2" data-testid={`edit-sched-desc-${item.id}`} />
              </div>
              <Input placeholder="رابط قوقل ماب (اختياري)" value={editForm.mapUrl} onChange={(e) => setEditForm(p => ({ ...p, mapUrl: e.target.value }))} className="text-xs" dir="ltr" data-testid={`edit-sched-map-${item.id}`} />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)} className="text-xs h-7">إلغاء</Button>
                <Button size="sm" className="text-xs h-7" disabled={updateItem.isPending} onClick={() => updateItem.mutate({ id: item.id, data: { timeSlot: editForm.timeSlot, descriptionAr: editForm.descriptionAr, sortOrder: editForm.sortOrder, mapUrl: editForm.mapUrl || null } })} data-testid={`save-sched-${item.id}`}>
                  <Save className="w-3 h-3 ml-1" /> حفظ
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs bg-stone-50 rounded-xl px-3 py-2 border border-stone-100">
              <Clock className="w-3 h-3 text-[#a67c2e] shrink-0" />
              <span className="text-slate-500 w-20 text-left shrink-0" dir="ltr">{item.timeSlot}</span>
              <span className="flex-1 text-slate-700">{item.descriptionAr}</span>
              <button onClick={() => { setEditingId(item.id); setEditForm({ timeSlot: item.timeSlot || "", descriptionAr: item.descriptionAr || "", sortOrder: item.sortOrder, mapUrl: item.mapUrl || "" }); }} className="shrink-0 p-1 text-blue-400 hover:text-blue-600 rounded" data-testid={`edit-sched-btn-${item.id}`}>
                <Pencil className="w-3 h-3" />
              </button>
              <button onClick={() => deleteItem.mutate(item.id)} className="shrink-0 p-1 text-red-400 hover:text-red-600 rounded" data-testid={`del-sched-btn-${item.id}`}>
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      ))}

      {showAdd && (
        <div className="border border-stone-200 rounded-xl p-2.5 bg-white space-y-2">
          <div className="grid grid-cols-3 gap-2">
            <Input placeholder="08:00 AM" value={addForm.timeSlot} onChange={(e) => setAddForm(p => ({ ...p, timeSlot: e.target.value }))} className="text-xs" dir="ltr" data-testid="add-sched-time" />
            <Input placeholder="الوصف بالعربي" value={addForm.descriptionAr} onChange={(e) => setAddForm(p => ({ ...p, descriptionAr: e.target.value }))} className="text-xs col-span-2" data-testid="add-sched-desc" />
          </div>
          <Input placeholder="رابط قوقل ماب (اختياري)" value={addForm.mapUrl} onChange={(e) => setAddForm(p => ({ ...p, mapUrl: e.target.value }))} className="text-xs" dir="ltr" data-testid="add-sched-map" />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)} className="text-xs h-7">إلغاء</Button>
            <Button size="sm" className="text-xs h-7" disabled={!addForm.timeSlot || !addForm.descriptionAr || createItem.isPending} onClick={() => createItem.mutate({ dayId: day.id, timeSlot: addForm.timeSlot, descriptionAr: addForm.descriptionAr, sortOrder: (sorted.length || 0) + 1, mapUrl: addForm.mapUrl || null })} data-testid="save-new-sched">
              <Save className="w-3 h-3 ml-1" /> إضافة
            </Button>
          </div>
        </div>
      )}

      {sorted.length === 0 && !showAdd && (
        <p className="text-xs text-slate-400 text-center py-2">لا يوجد جدول لهذا اليوم — اضغط "إضافة" لإنشاء جدول</p>
      )}
    </div>
  );
}

function DetailedDayCard({ day, hotel, activities, scheduleItems, isExpanded, onToggle, isToday, stats }: {
  day: Day;
  hotel?: HotelType;
  activities: Activity[];
  scheduleItems: ScheduleItem[];
  isExpanded: boolean;
  onToggle: () => void;
  isToday: boolean;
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
  const variantLabel = day.variant ? (day.variant === "A" ? " — خيار أ (مع القارب)" : " — خيار ب (بدون قارب)") : "";
  const [editMode, setEditMode] = useState(false);

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition-all ${isToday ? "border-[#e2c36b] shadow-lg ring-2 ring-[#e2c36b]/20" : isExpanded ? "border-[#e2c36b]/40 shadow-md" : "border-stone-200"}`}
      data-testid={`itinerary-day-${day.dayNumber}${day.variant ? `-${day.variant}` : ""}`}
    >
      <button onClick={onToggle} className="w-full p-4 text-right" data-testid={`itinerary-toggle-${day.dayNumber}`}>
        <div className="flex items-start gap-3">
          <div className="relative">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold text-base ${isToday ? "bg-[#e2c36b] text-[#13202b]" : `${color.bg} ${color.text}`}`}>
              {getDayLabel(day.dayNumber)}
            </div>
            {isToday && (
              <span className="absolute -top-1.5 -right-1.5 text-[8px] bg-[#13202b] text-[#e2c36b] px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap" data-testid="today-badge">اليوم</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${color.badge}`}>
                {day.dayNumber > 0 ? `يوم ${day.dayNumber}` : day.dayNumber === 0 ? "يوم السفر" : `تحضير ${Math.abs(day.dayNumber)}`}
              </span>
              {isToday && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e2c36b]/20 text-[#a67c2e]">اليوم الحالي</span>}
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-tight mt-1">{day.titleAr}{variantLabel}</h3>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-xs text-slate-500 flex items-center gap-1"><CalendarDays className="w-3 h-3" />{day.dateStr}</span>
              <span className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{day.cityAr}</span>
              {hotel && <span className="text-xs text-slate-400 flex items-center gap-1"><BedDouble className="w-3 h-3" />{hotel.nameAr}</span>}
            </div>
            {day.summaryAr && <p className="text-xs text-slate-500 mt-2 leading-relaxed">{day.summaryAr}</p>}
            {stats && stats.totalCount > 0 && (
              <div className="flex items-center gap-1.5 mt-2">
                <CheckCircle2 className={`w-3.5 h-3.5 ${stats.completedCount === stats.totalCount ? "text-green-500" : "text-slate-400"}`} />
                <span className={`text-xs ${stats.completedCount === stats.totalCount ? "text-green-600 font-medium" : "text-slate-500"}`}>{stats.completedCount}/{stats.totalCount} منجز</span>
              </div>
            )}
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-stone-100 px-4 pb-5">
          <div className="flex items-center justify-end mt-3 mb-2">
            <button
              onClick={(e) => { e.stopPropagation(); setEditMode(!editMode); }}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition ${editMode ? "bg-[#13202b] text-[#e2c36b]" : "bg-stone-100 text-slate-500 hover:bg-stone-200"}`}
              data-testid={`edit-mode-toggle-${day.dayNumber}`}
            >
              {editMode ? <X className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
              {editMode ? "إغلاق التعديل" : "تعديل الجدول"}
            </button>
          </div>

          {editMode ? (
            <InlineScheduleEditor day={day} />
          ) : (
            <>
              {scheduleItems.length > 0 && (
                <div className="mt-2 mb-5">
                  <p className="text-[11px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> الجدول الزمني
                  </p>
                  <div className="space-y-2 relative mr-4">
                    <div className="absolute right-0 top-2 bottom-2 w-0.5 bg-stone-100 rounded-full" />
                    {scheduleItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => (
                      <div key={item.id} className="flex items-center gap-3 relative" data-testid={`schedule-${item.id}`}>
                        <div className="absolute right-[-3px] top-1.5 w-2 h-2 rounded-full bg-[#e2c36b] border-2 border-white z-10" />
                        <button
                          onClick={() => toggleScheduleComplete.mutate({ id: item.id, completed: !item.completed })}
                          className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${item.completed ? "bg-green-500 border-green-500 text-white" : "border-gray-300 hover:border-green-400"}`}
                          data-testid={`toggle-schedule-${item.id}`}
                        >
                          {item.completed && <Check className="w-3 h-3" />}
                        </button>
                        <span className="shrink-0 w-20 text-xs font-medium text-slate-500 text-left pr-2" dir="ltr">{item.timeSlot}</span>
                        {item.mapUrl ? (
                          <a href={item.mapUrl} target="_blank" rel="noreferrer" className={`text-sm flex items-center gap-1 ${item.completed ? "line-through text-slate-400" : "text-sky-700 hover:text-sky-800 underline decoration-sky-300 underline-offset-2"}`} data-testid={`schedule-link-${item.id}`}>
                            <MapPin className="w-3 h-3 shrink-0 text-sky-500" />
                            {item.descriptionAr}
                          </a>
                        ) : (
                          <span className={`text-sm ${item.completed ? "line-through text-slate-400" : "text-slate-700"}`}>{item.descriptionAr}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activities.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> الأماكن والأنشطة
              </p>
              <div className="space-y-2.5">
                {activities.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                  <div key={act.id} className={`rounded-xl border p-3.5 transition ${act.completed ? "border-green-200 bg-green-50/30" : "border-stone-100 bg-stone-50/50"}`} data-testid={`itinerary-activity-${act.id}`}>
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
                        {act.notes && <p className={`text-xs mt-1 ${act.completed ? "text-slate-400" : "text-slate-500"}`}>{act.notes}</p>}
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
                    <div className="flex items-center gap-2 mt-2.5 flex-wrap mr-7">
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
  const { data: dayStats } = useQuery<DayStats[]>({ queryKey: ["/api/stats/days"] });
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [regionFilter, setRegionFilter] = useState("all");
  const dayRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const lastTargetDay = useRef<number | null>(null);
  const [location] = useLocation();

  const todayDayNumber = getTodayDayNumber();

  const targetDayNumber = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const dn = params.get("day");
    if (dn !== null && dn !== "") {
      const parsed = parseInt(dn, 10);
      return Number.isInteger(parsed) ? parsed : null;
    }
    return null;
  }, [location]);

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
  const filteredDays = regionFilter === "all"
    ? sortedDays
    : sortedDays?.filter(d => getRegionKey(d) === regionFilter);

  const setDayRef = useCallback((dayNumber: number, el: HTMLDivElement | null) => {
    if (el) dayRefs.current.set(dayNumber, el);
    else dayRefs.current.delete(dayNumber);
  }, []);

  useEffect(() => {
    if (!days) return;
    if (targetDayNumber !== null && targetDayNumber !== lastTargetDay.current) {
      lastTargetDay.current = targetDayNumber;
      const targetDay = days.find(d => d.dayNumber === targetDayNumber);
      if (targetDay) {
        setExpandedDay(targetDay.id);
        setTimeout(() => {
          const el = dayRefs.current.get(targetDayNumber);
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 200);
        return;
      }
    }
    if (targetDayNumber === null && lastTargetDay.current === null && todayDayNumber !== null && expandedDay === null) {
      lastTargetDay.current = -999;
      const todayDay = days.find(d => d.dayNumber === todayDayNumber);
      if (todayDay) setExpandedDay(todayDay.id);
    }
  }, [days, todayDayNumber, targetDayNumber]);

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
          {todayDayNumber !== null && <span className="text-[10px] bg-[#e2c36b]/20 text-[#e2c36b] px-2 py-0.5 rounded-full font-bold" data-testid="today-indicator">اليوم: يوم {todayDayNumber}</span>}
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
            <div key={day.id} ref={(el) => setDayRef(day.dayNumber, el)}>
              <DetailedDayCard
                day={day}
                hotel={day.hotelId ? hotelMap.get(day.hotelId) : undefined}
                activities={actsByDay.get(day.id) || []}
                scheduleItems={schedByDay.get(day.id) || []}
                isExpanded={expandedDay === day.id}
                onToggle={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                isToday={day.dayNumber === todayDayNumber}
                stats={statsMap.get(day.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
