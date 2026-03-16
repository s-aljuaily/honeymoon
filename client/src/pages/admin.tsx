import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useState } from "react";
import logoImg from "@assets/Sulaiman_and_Esraa-v02-02_1773658239497.png";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar, CalendarDays, Hotel, MapPin, Utensils, Compass, Pencil, Save, X,
  ChevronLeft, Search, Plus, Trash2, ExternalLink, Check, Home, Ticket, Globe, Navigation, Coffee,
  ChevronDown, AlertTriangle, CheckCircle2, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Day, Hotel as HotelType, Activity, Restaurant, Place, ScheduleItem } from "@shared/schema";

interface DayStats {
  dayId: number;
  dayNumber: number;
  dateStr: string;
  cityAr: string;
  activityCount: number;
  restaurantCount: number;
  coffeeCount: number;
  completedCount: number;
}

const bookingStatusLabels: Record<string, string> = {
  none: "لا يحتاج",
  pending: "بانتظار الحجز",
  booked: "تم الحجز",
};

const bookingStatusColors: Record<string, string> = {
  none: "bg-gray-100 text-gray-600",
  pending: "bg-amber-100 text-amber-700",
  booked: "bg-green-100 text-green-700",
};

function AdminBreadcrumb() {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 mb-6" data-testid="admin-breadcrumb">
      <Link href="/">
        <span className="hover:text-teal-600 cursor-pointer flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          الرئيسية
        </span>
      </Link>
      <ChevronLeft className="w-3.5 h-3.5" />
      <span className="text-gray-800 font-medium">لوحة الإدارة</span>
    </div>
  );
}

function DaysDashboard({ stats }: { stats: DayStats[] }) {
  const tripStats = stats.filter(s => s.dayNumber > 0);
  const underfilled = tripStats.filter(s => s.activityCount < 3);

  return (
    <div className="mb-6" data-testid="days-dashboard">
      <div className="flex items-center gap-2 mb-3">
        <Calendar className="w-4 h-4 text-[#a67c2e]" />
        <h3 className="text-sm font-bold text-gray-800">نظرة عامة على الأيام</h3>
        {underfilled.length > 0 && (
          <Badge className="bg-red-100 text-red-700 text-[10px]">
            <AlertTriangle className="w-3 h-3 ml-1" />
            {underfilled.length} أيام تحتاج تعبئة
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
        {tripStats.map(s => {
          const isLow = s.activityCount < 3;
          return (
            <div
              key={s.dayId}
              className={`rounded-lg border p-2 text-center text-xs ${isLow ? "border-red-300 bg-red-50" : "border-gray-200 bg-white"}`}
              data-testid={`dashboard-day-${s.dayNumber}`}
            >
              <p className={`font-bold text-sm ${isLow ? "text-red-600" : "text-gray-800"}`}>{s.dayNumber}</p>
              <p className="text-[10px] text-gray-400 truncate">{s.cityAr}</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <span className={`${isLow ? "text-red-600 font-bold" : "text-gray-600"}`}>{s.activityCount}</span>
                <Compass className="w-3 h-3 text-gray-400" />
              </div>
              <div className="flex items-center justify-center gap-1">
                <span className="text-gray-600">{s.restaurantCount}</span>
                <Utensils className="w-3 h-3 text-gray-400" />
              </div>
              {s.coffeeCount > 0 && (
                <div className="flex items-center justify-center gap-1">
                  <span className="text-amber-600">{s.coffeeCount}</span>
                  <Coffee className="w-3 h-3 text-amber-400" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DaySchedulePanel({ day }: { day: Day }) {
  const { data: scheduleItems } = useQuery<ScheduleItem[]>({ queryKey: ["/api/days", day.id, "schedule-items"] , queryFn: async () => { const res = await fetch(`/api/days/${day.id}/schedule-items`); return res.json(); }});
  const { data: dayActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: dayRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const { toast } = useToast();
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [schedForm, setSchedForm] = useState({ timeSlot: "", descriptionAr: "", sortOrder: 0, mapUrl: "" });
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);
  const [editSchedForm, setEditSchedForm] = useState({ timeSlot: "", descriptionAr: "", sortOrder: 0, mapUrl: "" });

  const openEditSchedule = (item: ScheduleItem) => {
    setEditingScheduleId(item.id);
    setEditSchedForm({ timeSlot: item.timeSlot || "", descriptionAr: item.descriptionAr || "", sortOrder: item.sortOrder, mapUrl: item.mapUrl || "" });
  };

  const acts = dayActivities?.filter(a => a.dayId === day.id) || [];
  const rests = dayRestaurants?.filter(r => r.dayId === day.id) || [];

  const createScheduleItem = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/schedule-items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", day.id, "schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
      setShowAddSchedule(false);
      setSchedForm({ timeSlot: "", descriptionAr: "", sortOrder: 0, mapUrl: "" });
      toast({ title: "تمت الإضافة" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateScheduleItem = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/schedule-items/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", day.id, "schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      setEditingScheduleId(null);
      toast({ title: "تم التعديل" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteScheduleItem = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/schedule-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", day.id, "schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
      toast({ title: "تم الحذف" });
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

  const toggleRestaurantComplete = useMutation({
    mutationFn: async ({ id, completed }: { id: number; completed: boolean }) => {
      await apiRequest("PATCH", `/api/restaurants/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
    },
  });

  return (
    <div className="border-t border-gray-100 mt-3 pt-3 space-y-4">
      <div className="flex items-center gap-3 text-xs">
        <Badge className="bg-sky-50 text-sky-700">{acts.length} فعالية</Badge>
        <Badge className="bg-amber-50 text-amber-700">{rests.length} مطعم</Badge>
        <Badge className="bg-gray-50 text-gray-600">{scheduleItems?.length || 0} جدول</Badge>
      </div>

      {acts.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2">الفعاليات</p>
          <div className="space-y-1">
            {acts.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
              <div key={act.id} className="flex items-center gap-2 text-xs bg-gray-50 rounded-lg px-3 py-2">
                <button
                  onClick={() => toggleActivityComplete.mutate({ id: act.id, completed: !act.completed })}
                  className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${act.completed ? "bg-green-500 border-green-500 text-white" : "border-gray-300 hover:border-green-400"}`}
                  data-testid={`toggle-activity-${act.id}`}
                >
                  {act.completed && <Check className="w-3 h-3" />}
                </button>
                <span className={`flex-1 ${act.completed ? "line-through text-gray-400" : "text-gray-700"}`}>{act.nameAr}</span>
                {act.time && <span className="text-gray-400">{act.time}</span>}
                {act.priority === "high" && <Badge className="bg-red-100 text-red-600 text-[10px]">عالية</Badge>}
              </div>
            ))}
          </div>
        </div>
      )}

      {rests.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2">المطاعم</p>
          <div className="space-y-1">
            {rests.sort((a, b) => a.sortOrder - b.sortOrder).map(rest => (
              <div key={rest.id} className="flex items-center gap-2 text-xs bg-gray-50 rounded-lg px-3 py-2">
                <button
                  onClick={() => toggleRestaurantComplete.mutate({ id: rest.id, completed: !rest.completed })}
                  className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${rest.completed ? "bg-green-500 border-green-500 text-white" : "border-gray-300 hover:border-green-400"}`}
                  data-testid={`toggle-restaurant-${rest.id}`}
                >
                  {rest.completed && <Check className="w-3 h-3" />}
                </button>
                <span className={`flex-1 ${rest.completed ? "line-through text-gray-400" : "text-gray-700"}`}>{rest.nameAr}</span>
                {rest.typeAr && <span className="text-gray-400">{rest.typeAr}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {scheduleItems && scheduleItems.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a67c2e] font-semibold mb-2">الجدول الزمني</p>
          <div className="space-y-1">
            {scheduleItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => (
              <div key={item.id}>
                {editingScheduleId === item.id ? (
                  <div className="border border-[#e2c36b]/40 rounded-lg p-2 bg-white space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <Input placeholder="08:00 AM" value={editSchedForm.timeSlot} onChange={(e) => setEditSchedForm(p => ({ ...p, timeSlot: e.target.value }))} className="text-xs" dir="ltr" data-testid={`edit-schedule-timeSlot-${item.id}`} />
                      <Input placeholder="الوصف" value={editSchedForm.descriptionAr} onChange={(e) => setEditSchedForm(p => ({ ...p, descriptionAr: e.target.value }))} className="text-xs col-span-2" data-testid={`edit-schedule-descriptionAr-${item.id}`} />
                    </div>
                    <Input placeholder="رابط قوقل ماب (اختياري)" value={editSchedForm.mapUrl} onChange={(e) => setEditSchedForm(p => ({ ...p, mapUrl: e.target.value }))} className="text-xs" dir="ltr" data-testid={`edit-schedule-mapUrl-${item.id}`} />
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setEditingScheduleId(null)} className="text-xs h-7">إلغاء</Button>
                      <Button size="sm" className="text-xs h-7" disabled={updateScheduleItem.isPending} onClick={() => updateScheduleItem.mutate({ id: item.id, data: { timeSlot: editSchedForm.timeSlot, descriptionAr: editSchedForm.descriptionAr, sortOrder: editSchedForm.sortOrder, mapUrl: editSchedForm.mapUrl || null } })} data-testid={`save-schedule-${item.id}`}>
                        <Save className="w-3 h-3 ml-1" />
                        حفظ
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs bg-gray-50 rounded-lg px-3 py-2">
                    <Clock className="w-3 h-3 text-gray-400 shrink-0" />
                    <span className="text-gray-500 w-20 text-left shrink-0" dir="ltr">{item.timeSlot}</span>
                    {item.mapUrl ? (
                      <a href={item.mapUrl} target="_blank" rel="noreferrer" className="flex-1 text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1" data-testid={`schedule-map-link-${item.id}`}>
                        <MapPin className="w-3 h-3 shrink-0" />
                        {item.descriptionAr}
                      </a>
                    ) : (
                      <span className="flex-1 text-gray-700">{item.descriptionAr}</span>
                    )}
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-blue-400 hover:text-blue-600" onClick={() => openEditSchedule(item)} data-testid={`edit-schedule-${item.id}`}>
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-400 hover:text-red-600" onClick={() => deleteScheduleItem.mutate(item.id)} data-testid={`delete-schedule-${item.id}`}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => setShowAddSchedule(true)} className="text-xs" data-testid={`add-schedule-day-${day.id}`}>
          <Plus className="w-3 h-3 ml-1" />
          إضافة جدول
        </Button>
      </div>

      {showAddSchedule && (
        <div className="border border-gray-200 rounded-lg p-3 space-y-2 bg-white">
          <div className="grid grid-cols-3 gap-2">
            <Input placeholder="08:00 AM" value={schedForm.timeSlot} onChange={(e) => setSchedForm(p => ({ ...p, timeSlot: e.target.value }))} className="text-xs" dir="ltr" data-testid="input-schedule-timeSlot" />
            <Input placeholder="الوصف" value={schedForm.descriptionAr} onChange={(e) => setSchedForm(p => ({ ...p, descriptionAr: e.target.value }))} className="text-xs col-span-2" data-testid="input-schedule-descriptionAr" />
          </div>
          <Input placeholder="رابط قوقل ماب (اختياري)" value={schedForm.mapUrl} onChange={(e) => setSchedForm(p => ({ ...p, mapUrl: e.target.value }))} className="text-xs" dir="ltr" data-testid="input-schedule-mapUrl" />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setShowAddSchedule(false)} className="text-xs">إلغاء</Button>
            <Button
              size="sm"
              className="text-xs"
              disabled={!schedForm.timeSlot || !schedForm.descriptionAr || createScheduleItem.isPending}
              onClick={() => createScheduleItem.mutate({ dayId: day.id, timeSlot: schedForm.timeSlot, descriptionAr: schedForm.descriptionAr, sortOrder: (scheduleItems?.length || 0) + 1, mapUrl: schedForm.mapUrl || null })}
              data-testid="button-save-schedule"
            >
              <Save className="w-3 h-3 ml-1" />
              إضافة
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function DaysTab() {
  const { data: days, isLoading } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: allHotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: dayStats } = useQuery<DayStats[]>({ queryKey: ["/api/stats/days"] });
  const { toast } = useToast();
  const [editingDay, setEditingDay] = useState<Day | null>(null);
  const [showAddDay, setShowAddDay] = useState(false);
  const [showAddDayWarning, setShowAddDayWarning] = useState(false);
  const [expandedDayId, setExpandedDayId] = useState<number | null>(null);
  const emptyDayForm = { dayNumber: 0, dateStr: "", city: "", cityAr: "", theme: "", themeAr: "", status: "planned", sortOrder: 0, summaryAr: "", titleAr: "", hotelId: "" };
  const [dayForm, setDayForm] = useState(emptyDayForm);

  const createDay = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/days", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
      setShowAddDay(false);
      setDayForm(emptyDayForm);
      toast({ title: "تمت الإضافة" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateDay = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/days/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
      setEditingDay(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteDay = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/days/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openEdit = (day: Day) => {
    setEditingDay(day);
    setDayForm({
      dayNumber: day.dayNumber,
      dateStr: day.dateStr,
      city: day.city,
      cityAr: day.cityAr,
      theme: day.theme,
      themeAr: day.themeAr,
      status: day.status,
      sortOrder: day.sortOrder,
      summaryAr: day.summaryAr || "",
      titleAr: day.titleAr || "",
      hotelId: day.hotelId ? String(day.hotelId) : "",
    });
  };

  const saveDayData = () => {
    const payload: Record<string, unknown> = {
      dayNumber: Number(dayForm.dayNumber),
      dateStr: dayForm.dateStr,
      city: dayForm.city,
      cityAr: dayForm.cityAr,
      theme: dayForm.theme,
      themeAr: dayForm.themeAr,
      status: dayForm.status,
      sortOrder: Number(dayForm.sortOrder),
      summaryAr: dayForm.summaryAr || null,
      titleAr: dayForm.titleAr || null,
      hotelId: dayForm.hotelId && dayForm.hotelId !== "none" ? Number(dayForm.hotelId) : null,
    };
    if (editingDay) {
      updateDay.mutate({ id: editingDay.id, data: payload });
    } else {
      createDay.mutate(payload);
    }
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  const dayFormDialog = (
    <Dialog open={!!editingDay || showAddDay} onOpenChange={() => { setEditingDay(null); setShowAddDay(false); }}>
      <DialogContent dir="rtl" className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingDay ? `تعديل يوم ${editingDay.dayNumber}` : "إضافة يوم جديد"}</DialogTitle>
          <DialogDescription>
            {editingDay ? "تعديل بيانات اليوم" : "إضافة يوم جديد للرحلة"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رقم اليوم</label>
              <Input type="number" value={dayForm.dayNumber} onChange={(e) => setDayForm(p => ({ ...p, dayNumber: Number(e.target.value) }))} data-testid="input-day-number" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">التاريخ</label>
              <Input value={dayForm.dateStr} onChange={(e) => setDayForm(p => ({ ...p, dateStr: e.target.value }))} placeholder="20 أبريل" data-testid="input-day-date" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">المدينة بالعربي</label>
              <Input value={dayForm.cityAr} onChange={(e) => setDayForm(p => ({ ...p, cityAr: e.target.value }))} data-testid="input-day-cityAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">المدينة بالإنجليزي</label>
              <Input value={dayForm.city} onChange={(e) => setDayForm(p => ({ ...p, city: e.target.value }))} dir="ltr" data-testid="input-day-city" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الثيم بالعربي</label>
              <Input value={dayForm.themeAr} onChange={(e) => setDayForm(p => ({ ...p, themeAr: e.target.value }))} data-testid="input-day-themeAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الثيم بالإنجليزي</label>
              <Input value={dayForm.theme} onChange={(e) => setDayForm(p => ({ ...p, theme: e.target.value }))} dir="ltr" data-testid="input-day-theme" />
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">الفندق</label>
            <Select value={dayForm.hotelId} onValueChange={(v) => setDayForm(p => ({ ...p, hotelId: v }))}>
              <SelectTrigger data-testid="select-day-hotel">
                <SelectValue placeholder="اختر فندق (اختياري)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون فندق</SelectItem>
                {allHotels?.map(h => (
                  <SelectItem key={h.id} value={String(h.id)}>{h.nameAr}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">العنوان</label>
            <Input value={dayForm.titleAr} onChange={(e) => setDayForm(p => ({ ...p, titleAr: e.target.value }))} data-testid="input-day-titleAr" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">الملخص</label>
            <Textarea value={dayForm.summaryAr} onChange={(e) => setDayForm(p => ({ ...p, summaryAr: e.target.value }))} className="min-h-[80px]" data-testid="input-day-summary" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">ترتيب العرض</label>
            <Input type="number" value={dayForm.sortOrder} onChange={(e) => setDayForm(p => ({ ...p, sortOrder: Number(e.target.value) }))} data-testid="input-day-sortOrder" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setEditingDay(null); setShowAddDay(false); }}>إلغاء</Button>
          <Button
            onClick={saveDayData}
            disabled={updateDay.isPending || createDay.isPending}
            data-testid="button-save-day"
          >
            <Save className="w-4 h-4 ml-1" />
            حفظ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-3" data-testid="days-tab">
      {dayStats && <DaysDashboard stats={dayStats} />}

      <AlertDialog open={showAddDayWarning} onOpenChange={setShowAddDayWarning}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              تحذير: إضافة يوم جديد
            </AlertDialogTitle>
            <AlertDialogDescription>
              إضافة يوم جديد يعني تغيير خطة الرحلة بالكامل. هل أنت متأكد من رغبتك في إضافة يوم جديد؟ هذا القرار يتطلب مراجعة الحجوزات والفنادق.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setDayForm(emptyDayForm); setShowAddDay(true); setShowAddDayWarning(false); }}>
              نعم، أضف يوم جديد
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex justify-end">
        <Button onClick={() => setShowAddDayWarning(true)} data-testid="button-add-day">
          <Plus className="w-4 h-4 ml-1" />
          إضافة يوم
        </Button>
      </div>
      {days?.map((day) => {
        const isExpanded = expandedDayId === day.id;
        const stat = dayStats?.find(s => s.dayId === day.id);
        return (
          <Card key={day.id} className={`border ${isExpanded ? "border-[#e2c36b]/40 shadow-md" : "border-gray-200"}`} data-testid={`admin-day-${day.dayNumber}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-3">
                <button className="flex items-center gap-3 flex-1 text-right" onClick={() => setExpandedDayId(isExpanded ? null : day.id)} data-testid={`expand-day-${day.dayNumber}`}>
                  <div className="w-10 h-10 rounded-lg bg-[#13202b] flex items-center justify-center">
                    <span className="text-[#e2c36b] font-bold">{day.dayNumber}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{day.cityAr} — {day.dateStr}</p>
                    <p className="text-sm text-gray-500">{day.themeAr}</p>
                    {stat && (
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${stat.activityCount < 3 && day.dayNumber > 0 ? "bg-red-100 text-red-600 font-bold" : "bg-gray-100 text-gray-600"}`}>{stat.activityCount} فعالية</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{stat.restaurantCount} مطعم</span>
                        {stat.coffeeCount > 0 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-600">{stat.coffeeCount} كوفي</span>}
                        {stat.completedCount > 0 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-50 text-green-600">✓ {stat.completedCount}</span>}
                      </div>
                    )}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                </button>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); openEdit(day); }} data-testid={`edit-day-${day.dayNumber}`}>
                    <Pencil className="w-3.5 h-3.5 ml-1" />
                    تعديل
                  </Button>
                  <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); deleteDay.mutate(day.id); }} disabled={deleteDay.isPending} data-testid={`delete-day-${day.dayNumber}`}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              {isExpanded && <DaySchedulePanel day={day} />}
            </CardContent>
          </Card>
        );
      })}
      {dayFormDialog}
    </div>
  );
}

interface EditFormData {
  nameAr: string;
  name: string;
  time: string;
  notes: string;
  mapUrl: string;
  directionsUrl: string;
  officialWebsite: string;
  bookingUrl: string;
  bookingRequired: boolean;
}

function PlaceSearchCombobox({ onSelect }: { onSelect: (place: Place) => void }) {
  const { data: allPlaces } = useQuery<Place[]>({ queryKey: ["/api/places"] });
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = { current: null as HTMLDivElement | null };

  const matches = q.length >= 2
    ? (allPlaces || []).filter(p =>
        p.name.toLowerCase().includes(q.toLowerCase()) || p.nameAr.includes(q)
      ).slice(0, 8)
    : [];

  return (
    <div
      className="relative"
      ref={(el) => { containerRef.current = el; }}
      onBlur={(e) => {
        if (containerRef.current && !containerRef.current.contains(e.relatedTarget as Node)) {
          setTimeout(() => setOpen(false), 150);
        }
      }}
    >
      <label className="text-sm text-gray-600 mb-1 block">بحث في الأماكن (اختياري)</label>
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="ابحث عن مكان لملء البيانات تلقائياً..."
          className="pr-10"
          dir="auto"
          data-testid="input-place-search"
        />
      </div>
      {open && matches.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {matches.map(p => (
            <button
              key={p.id}
              type="button"
              className="w-full text-right px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
              onClick={() => { onSelect(p); setQ(p.nameAr); setOpen(false); }}
              data-testid={`place-option-${p.id}`}
            >
              <p className="text-sm font-medium text-gray-900">{p.nameAr}</p>
              <p className="text-xs text-gray-400">{p.name} — {p.city} — {p.category}</p>
            </button>
          ))}
        </div>
      )}
      {open && q.length >= 2 && matches.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-center">
          <p className="text-xs text-gray-400">لا توجد نتائج لـ "{q}"</p>
        </div>
      )}
    </div>
  );
}

function ActivitiesTab() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: allActivities, isLoading } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<Activity | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formData, setFormData] = useState<EditFormData>({
    nameAr: "", name: "", time: "", notes: "", mapUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false,
  });
  const [newDayId, setNewDayId] = useState<string>("");
  const [activityCategory, setActivityCategory] = useState("");
  const [showCrowdedWarning, setShowCrowdedWarning] = useState(false);
  const [pendingSaveData, setPendingSaveData] = useState<Record<string, unknown> | null>(null);

  const createActivity = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/activities", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setEditItem(null);
      setIsNew(false);
      toast({ title: "تم إضافة الفعالية" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/activities/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setEditItem(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/activities/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openEdit = (item: Activity) => {
    setEditItem(item);
    setIsNew(false);
    setNewDayId(item.dayId.toString());
    setActivityCategory(item.category || "");
    setFormData({
      nameAr: item.nameAr, name: item.name, time: item.time || "",
      notes: item.notes || "", mapUrl: item.mapUrl || "", directionsUrl: item.directionsUrl || "",
      officialWebsite: item.officialWebsite || "", bookingUrl: item.bookingUrl || "", bookingRequired: item.bookingRequired || false,
    });
  };

  const openNew = () => {
    setEditItem({} as Activity);
    setIsNew(true);
    setNewDayId(days?.[0]?.id?.toString() || "");
    setActivityCategory("");
    setFormData({ nameAr: "", name: "", time: "", notes: "", mapUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false });
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  const getDayInfo = (dayId: number) => days?.find(d => d.id === dayId);
  const sorted = [...(allActivities || [])].sort((a, b) => {
    const dayA = getDayInfo(a.dayId);
    const dayB = getDayInfo(b.dayId);
    return (dayA?.dayNumber || 0) - (dayB?.dayNumber || 0) || a.sortOrder - b.sortOrder;
  });

  return (
    <div data-testid="activities-tab">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">إجمالي: {sorted.length} فعالية</span>
        <Button size="sm" onClick={openNew} data-testid="button-add-activity">
          <Plus className="w-4 h-4 ml-1" />
          إضافة فعالية
        </Button>
      </div>
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="text-right w-14">اليوم</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right w-20">الوقت</TableHead>
              <TableHead className="text-right w-20">الأولوية</TableHead>
              <TableHead className="text-right w-20">حجز</TableHead>
              <TableHead className="text-right w-20">الحالة</TableHead>
              <TableHead className="text-right w-24">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((item) => {
              const dayInfo = getDayInfo(item.dayId);
              return (
                <TableRow key={item.id} data-testid={`activity-row-${item.id}`}>
                  <TableCell><Badge variant="outline" className="text-xs">{dayInfo?.dayNumber || "?"}</Badge></TableCell>
                  <TableCell>
                    <p className="font-medium text-gray-900 text-sm">{item.nameAr}</p>
                    <p className="text-xs text-gray-400">{item.name}</p>
                  </TableCell>
                  <TableCell className="text-xs text-gray-600">{item.time || "-"}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${item.priority === "high" ? "bg-red-100 text-red-700" : item.priority === "medium" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                      {item.priority === "high" ? "عالية" : item.priority === "medium" ? "متوسطة" : "منخفضة"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.bookingRequired ? <Badge className="bg-rose-100 text-rose-700 text-[10px]">نعم</Badge> : <span className="text-xs text-gray-400">لا</span>}
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={() => updateItem.mutate({ id: item.id, data: { completed: !item.completed } })}
                      className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium transition ${item.completed ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
                      data-testid={`toggle-complete-activity-${item.id}`}
                    >
                      {item.completed ? <CheckCircle2 className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border border-gray-300" />}
                      {item.completed ? "مكتمل" : "قيد التنفيذ"}
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(item)} data-testid={`edit-activity-${item.id}`}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-700" onClick={() => deleteItem.mutate(item.id)} data-testid={`delete-activity-${item.id}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!editItem} onOpenChange={() => { setEditItem(null); setIsNew(false); }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isNew ? "إضافة فعالية جديدة" : "تعديل فعالية"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-lg p-3">
              <label className="text-sm font-bold text-[#a67c2e] mb-1.5 block flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                اليوم
              </label>
              <Select value={newDayId} onValueChange={setNewDayId}>
                <SelectTrigger data-testid="select-activity-day" className="bg-white"><SelectValue placeholder="اختر اليوم" /></SelectTrigger>
                <SelectContent>
                  {days?.map(d => <SelectItem key={d.id} value={d.id.toString()}>يوم {d.dayNumber} — {d.dateStr} — {d.cityAr}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {isNew && (
              <PlaceSearchCombobox onSelect={(place) => {
                setFormData(p => ({
                  ...p,
                  name: place.name,
                  nameAr: place.nameAr,
                  mapUrl: place.googleMapsUrl || "",
                  officialWebsite: place.officialWebsite || "",
                  bookingUrl: place.bookingUrl || "",
                  bookingRequired: place.bookingRequired || false,
                }));
                setActivityCategory(place.category || "");
              }} />
            )}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي</label>
              <Input value={formData.nameAr} onChange={(e) => setFormData(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-edit-nameAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي</label>
              <Input value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} data-testid="input-edit-name" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الوقت</label>
              <Input value={formData.time} onChange={(e) => setFormData(p => ({ ...p, time: e.target.value }))} placeholder="09:00 AM" data-testid="input-edit-time" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الفئة</label>
              <Input value={activityCategory} onChange={(e) => setActivityCategory(e.target.value)} placeholder="Nature, Safari, Adventure..." dir="ltr" data-testid="input-edit-category" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
              <Textarea value={formData.notes} onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))} data-testid="input-edit-notes" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
              <Input value={formData.mapUrl} onChange={(e) => setFormData(p => ({ ...p, mapUrl: e.target.value }))} dir="ltr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
              <Input value={formData.officialWebsite} onChange={(e) => setFormData(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
              <Input value={formData.bookingUrl} onChange={(e) => setFormData(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={formData.bookingRequired} onChange={(e) => setFormData(p => ({ ...p, bookingRequired: e.target.checked }))} className="rounded" data-testid="input-edit-bookingRequired" />
              <label className="text-sm text-gray-600">يتطلب حجز مسبق</label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditItem(null); setIsNew(false); }}>إلغاء</Button>
            <Button
              onClick={() => {
                const data: Record<string, unknown> = {
                  nameAr: formData.nameAr, name: formData.name || formData.nameAr,
                  time: formData.time || null, notes: formData.notes || null,
                  mapUrl: formData.mapUrl || null, directionsUrl: formData.directionsUrl || null,
                  officialWebsite: formData.officialWebsite || null, bookingUrl: formData.bookingUrl || null,
                  bookingRequired: formData.bookingRequired,
                  category: activityCategory || null,
                };
                if (isNew) {
                  data.dayId = parseInt(newDayId);
                  data.sortOrder = (allActivities?.filter(a => a.dayId === parseInt(newDayId)).length || 0) + 1;
                  data.addedBy = "سليمان";
                  const dayActivityCount = allActivities?.filter(a => a.dayId === parseInt(newDayId)).length || 0;
                  if (dayActivityCount >= 5) {
                    setPendingSaveData(data);
                    setShowCrowdedWarning(true);
                    return;
                  }
                  createActivity.mutate(data);
                } else if (editItem) {
                  updateItem.mutate({ id: editItem.id, data });
                }
              }}
              disabled={createActivity.isPending || updateItem.isPending || (isNew && !newDayId)}
              data-testid="button-save-activity"
            >
              <Save className="w-4 h-4 ml-1" />
              {isNew ? "إضافة" : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showCrowdedWarning} onOpenChange={setShowCrowdedWarning}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              يوم مكتظ بالفعاليات
            </AlertDialogTitle>
            <AlertDialogDescription>
              هذا اليوم يحتوي بالفعل على 5 فعاليات أو أكثر. إضافة المزيد قد يجعل الجدول مرهقًا. هل تريد المتابعة؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingSaveData(null)}>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pendingSaveData) createActivity.mutate(pendingSaveData); setPendingSaveData(null); setShowCrowdedWarning(false); }}>
              نعم، أضف الفعالية
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function RestaurantsTab() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: allRestaurants, isLoading } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<Restaurant | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formData, setFormData] = useState<EditFormData>({
    nameAr: "", name: "", time: "", notes: "", mapUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false,
  });
  const [newDayId, setNewDayId] = useState<string>("");
  const [restType, setRestType] = useState("");
  const [restTypeAr, setRestTypeAr] = useState("");
  const [showDuplicateMealWarning, setShowDuplicateMealWarning] = useState(false);
  const [duplicateMealType, setDuplicateMealType] = useState("");
  const [pendingSaveData, setPendingSaveData] = useState<Record<string, unknown> | null>(null);

  const createRestaurant = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/restaurants", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setEditItem(null);
      setIsNew(false);
      toast({ title: "تم إضافة المطعم" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/restaurants/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setEditItem(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/restaurants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openEdit = (item: Restaurant) => {
    setEditItem(item);
    setIsNew(false);
    setNewDayId(item.dayId.toString());
    setRestType(item.type || "");
    setRestTypeAr(item.typeAr || "");
    setFormData({
      nameAr: item.nameAr, name: item.name, time: "",
      notes: item.notes || "", mapUrl: item.mapUrl || "", directionsUrl: item.directionsUrl || "",
      officialWebsite: item.officialWebsite || "", bookingUrl: item.bookingUrl || "", bookingRequired: item.bookingRequired || false,
    });
  };

  const openNew = () => {
    setEditItem({} as Restaurant);
    setIsNew(true);
    setNewDayId(days?.[0]?.id?.toString() || "");
    setRestType(""); setRestTypeAr("");
    setFormData({ nameAr: "", name: "", time: "", notes: "", mapUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false });
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  const getDayInfo = (dayId: number) => days?.find(d => d.id === dayId);
  const sorted = [...(allRestaurants || [])].sort((a, b) => {
    const dayA = getDayInfo(a.dayId);
    const dayB = getDayInfo(b.dayId);
    return (dayA?.dayNumber || 0) - (dayB?.dayNumber || 0) || a.sortOrder - b.sortOrder;
  });

  return (
    <div data-testid="restaurants-tab">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">إجمالي: {sorted.length} مطعم</span>
        <Button size="sm" onClick={openNew} data-testid="button-add-restaurant">
          <Plus className="w-4 h-4 ml-1" />
          إضافة مطعم
        </Button>
      </div>
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="text-right w-14">اليوم</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right w-24">النوع</TableHead>
              <TableHead className="text-right w-20">حجز</TableHead>
              <TableHead className="text-right w-20">الحالة</TableHead>
              <TableHead className="text-right w-24">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((item) => {
              const dayInfo = getDayInfo(item.dayId);
              return (
                <TableRow key={item.id} data-testid={`restaurant-row-${item.id}`}>
                  <TableCell><Badge variant="outline" className="text-xs">{dayInfo?.dayNumber || "?"}</Badge></TableCell>
                  <TableCell>
                    <p className="font-medium text-gray-900 text-sm">{item.nameAr}</p>
                    <p className="text-xs text-gray-400">{item.name}</p>
                  </TableCell>
                  <TableCell className="text-xs text-gray-600">{item.typeAr || item.type || "-"}</TableCell>
                  <TableCell>
                    {item.bookingRequired ? <Badge className="bg-rose-100 text-rose-700 text-[10px]">نعم</Badge> : <span className="text-xs text-gray-400">لا</span>}
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={() => updateItem.mutate({ id: item.id, data: { completed: !item.completed } })}
                      className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium transition ${item.completed ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
                      data-testid={`toggle-complete-restaurant-${item.id}`}
                    >
                      {item.completed ? <CheckCircle2 className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border border-gray-300" />}
                      {item.completed ? "مكتمل" : "قيد التنفيذ"}
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(item)} data-testid={`edit-restaurant-${item.id}`}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-700" onClick={() => deleteItem.mutate(item.id)} data-testid={`delete-restaurant-${item.id}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!editItem} onOpenChange={() => { setEditItem(null); setIsNew(false); }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isNew ? "إضافة مطعم جديد" : "تعديل مطعم"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-lg p-3">
              <label className="text-sm font-bold text-[#a67c2e] mb-1.5 block flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                اليوم
              </label>
              <Select value={newDayId} onValueChange={setNewDayId}>
                <SelectTrigger data-testid="select-restaurant-day" className="bg-white"><SelectValue placeholder="اختر اليوم" /></SelectTrigger>
                <SelectContent>
                  {days?.map(d => <SelectItem key={d.id} value={d.id.toString()}>يوم {d.dayNumber} — {d.dateStr} — {d.cityAr}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {isNew && (
              <PlaceSearchCombobox onSelect={(place) => {
                setFormData(p => ({
                  ...p,
                  name: place.name,
                  nameAr: place.nameAr,
                  mapUrl: place.googleMapsUrl || "",
                  officialWebsite: place.officialWebsite || "",
                  bookingUrl: place.bookingUrl || "",
                  bookingRequired: place.bookingRequired || false,
                }));
                if (place.category) {
                  setRestType(place.category);
                  setRestTypeAr(place.category);
                }
              }} />
            )}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي</label>
              <Input value={formData.nameAr} onChange={(e) => setFormData(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-edit-nameAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي</label>
              <Input value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} data-testid="input-edit-name" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">النوع (إنجليزي)</label>
                <Input value={restType} onChange={(e) => setRestType(e.target.value)} placeholder="Cafe" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">النوع (عربي)</label>
                <Input value={restTypeAr} onChange={(e) => setRestTypeAr(e.target.value)} placeholder="كافيه" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
              <Textarea value={formData.notes} onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))} data-testid="input-edit-notes" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
              <Input value={formData.mapUrl} onChange={(e) => setFormData(p => ({ ...p, mapUrl: e.target.value }))} dir="ltr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
              <Input value={formData.officialWebsite} onChange={(e) => setFormData(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
              <Input value={formData.bookingUrl} onChange={(e) => setFormData(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={formData.bookingRequired} onChange={(e) => setFormData(p => ({ ...p, bookingRequired: e.target.checked }))} className="rounded" data-testid="input-edit-bookingRequired" />
              <label className="text-sm text-gray-600">يتطلب حجز مسبق</label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditItem(null); setIsNew(false); }}>إلغاء</Button>
            <Button
              onClick={() => {
                const data: Record<string, unknown> = {
                  nameAr: formData.nameAr, name: formData.name || formData.nameAr,
                  type: restType || null, typeAr: restTypeAr || null,
                  notes: formData.notes || null, mapUrl: formData.mapUrl || null,
                  directionsUrl: formData.directionsUrl || null, officialWebsite: formData.officialWebsite || null,
                  bookingUrl: formData.bookingUrl || null, bookingRequired: formData.bookingRequired,
                };
                data.dayId = parseInt(newDayId);
                if (isNew) {
                  data.sortOrder = (allRestaurants?.filter(r => r.dayId === parseInt(newDayId)).length || 0) + 1;
                  if (restType) {
                    const existingTypes = allRestaurants?.filter(r => r.dayId === parseInt(newDayId)).map(r => r.type?.toLowerCase()) || [];
                    if (existingTypes.includes(restType.toLowerCase())) {
                      setPendingSaveData(data);
                      setDuplicateMealType(restTypeAr || restType);
                      setShowDuplicateMealWarning(true);
                      return;
                    }
                  }
                  createRestaurant.mutate(data);
                } else if (editItem) {
                  updateItem.mutate({ id: editItem.id, data });
                }
              }}
              disabled={createRestaurant.isPending || updateItem.isPending || (isNew && !newDayId)}
              data-testid="button-save-restaurant"
            >
              <Save className="w-4 h-4 ml-1" />
              {isNew ? "إضافة" : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDuplicateMealWarning} onOpenChange={setShowDuplicateMealWarning}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              نوع وجبة مكرر
            </AlertDialogTitle>
            <AlertDialogDescription>
              يوجد بالفعل مطعم من نوع "{duplicateMealType}" في هذا اليوم. هل تريد إضافة مطعم آخر من نفس النوع؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingSaveData(null)}>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pendingSaveData) createRestaurant.mutate(pendingSaveData); setPendingSaveData(null); setShowDuplicateMealWarning(false); }}>
              نعم، أضف المطعم
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PlacesTab() {
  const { data: places, isLoading } = useQuery<Place[]>({ queryKey: ["/api/places"] });
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [placeForm, setPlaceForm] = useState({
    name: "", nameAr: "", category: "", city: "", googleMapsUrl: "", directionsUrl: "",
    officialWebsite: "", bookingUrl: "", bookingRequired: false, duration: "", notesAr: "",
  });

  const createPlace = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/places", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/places"] });
      setEditPlace(null);
      setIsNew(false);
      toast({ title: "تم إضافة المكان" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updatePlace = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/places/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/places"] });
      setEditPlace(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deletePlace = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/places/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/places"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openNew = () => {
    setIsNew(true);
    setEditPlace({ id: 0 } as Place);
    setPlaceForm({ name: "", nameAr: "", category: "", city: "", googleMapsUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false, duration: "", notesAr: "" });
  };

  const openEdit = (place: Place) => {
    setIsNew(false);
    setEditPlace(place);
    setPlaceForm({
      name: place.name, nameAr: place.nameAr, category: place.category || "",
      city: place.city || "", googleMapsUrl: place.googleMapsUrl || "",
      directionsUrl: place.directionsUrl || "", officialWebsite: place.officialWebsite || "",
      bookingUrl: place.bookingUrl || "", bookingRequired: place.bookingRequired || false,
      duration: place.duration || "", notesAr: place.notesAr || "",
    });
  };

  const categories = Array.from(new Set((places || []).map(p => p.category).filter(Boolean))).sort();

  const filteredPlaces = places?.filter(p => {
    const matchesSearch = !search || p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.city && p.city.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }) || [];

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  return (
    <div data-testid="places-tab">
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو المدينة..."
            className="pr-10"
            data-testid="input-search-places"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-40" data-testid="select-category-filter">
            <SelectValue placeholder="الفئة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الفئات</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat!}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={openNew} data-testid="button-add-place">
          <Plus className="w-4 h-4 ml-1" />
          إضافة مكان
        </Button>
      </div>

      {filteredPlaces.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <MapPin className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>{search ? "لا توجد نتائج" : "لا توجد أماكن بعد"}</p>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="text-right">الاسم</TableHead>
                <TableHead className="text-right w-24">المدينة</TableHead>
                <TableHead className="text-right w-24">الفئة</TableHead>
                <TableHead className="text-right w-20">حجز</TableHead>
                <TableHead className="text-right w-24">روابط</TableHead>
                <TableHead className="text-right w-24">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlaces.map((place) => (
                <TableRow key={place.id} data-testid={`place-row-${place.id}`}>
                  <TableCell>
                    <p className="font-medium text-gray-900 text-sm">{place.nameAr}</p>
                    <p className="text-xs text-gray-400">{place.name}</p>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">{place.city || "—"}</TableCell>
                  <TableCell>
                    {place.category && <Badge variant="outline" className="text-[10px]">{place.category}</Badge>}
                  </TableCell>
                  <TableCell>
                    {place.bookingRequired ? (
                      <Badge className="bg-amber-100 text-amber-700 text-[10px]">نعم</Badge>
                    ) : (
                      <span className="text-xs text-gray-400">لا</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {place.officialWebsite && (
                        <a href={place.officialWebsite} target="_blank" rel="noreferrer" aria-label="الموقع الرسمي">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-blue-600 hover:text-blue-800" data-testid={`place-website-${place.id}`}>
                            <Globe className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                      {place.bookingUrl && (
                        <a href={place.bookingUrl} target="_blank" rel="noreferrer" aria-label="رابط الحجز">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-amber-600 hover:text-amber-800" data-testid={`place-booking-${place.id}`}>
                            <Ticket className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                      {place.googleMapsUrl && (
                        <a href={place.googleMapsUrl} target="_blank" rel="noreferrer" aria-label="خريطة">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-teal-600 hover:text-teal-800" data-testid={`place-map-${place.id}`}>
                            <Navigation className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(place)} data-testid={`edit-place-${place.id}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-700" onClick={() => deletePlace.mutate(place.id)} data-testid={`delete-place-${place.id}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!editPlace} onOpenChange={() => { setEditPlace(null); setIsNew(false); }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isNew ? "إضافة مكان جديد" : "تعديل المكان"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي *</label>
                <Input value={placeForm.nameAr} onChange={(e) => setPlaceForm(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-place-nameAr" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي *</label>
                <Input value={placeForm.name} onChange={(e) => setPlaceForm(p => ({ ...p, name: e.target.value }))} dir="ltr" data-testid="input-place-name" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">المدينة</label>
                <Input value={placeForm.city} onChange={(e) => setPlaceForm(p => ({ ...p, city: e.target.value }))} data-testid="input-place-city" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الفئة</label>
                <Input value={placeForm.category} onChange={(e) => setPlaceForm(p => ({ ...p, category: e.target.value }))} placeholder="مطعم، نشاط، معلم..." data-testid="input-place-category" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
              <Input value={placeForm.googleMapsUrl} onChange={(e) => setPlaceForm(p => ({ ...p, googleMapsUrl: e.target.value }))} dir="ltr" data-testid="input-place-googleMapsUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
              <Input value={placeForm.officialWebsite} onChange={(e) => setPlaceForm(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" data-testid="input-place-officialWebsite" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
              <Input value={placeForm.bookingUrl} onChange={(e) => setPlaceForm(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" data-testid="input-place-bookingUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">المدة المقترحة</label>
              <Input value={placeForm.duration} onChange={(e) => setPlaceForm(p => ({ ...p, duration: e.target.value }))} placeholder="2 ساعة" data-testid="input-place-duration" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
              <Textarea value={placeForm.notesAr} onChange={(e) => setPlaceForm(p => ({ ...p, notesAr: e.target.value }))} data-testid="input-place-notesAr" />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={placeForm.bookingRequired}
                onChange={(e) => setPlaceForm(p => ({ ...p, bookingRequired: e.target.checked }))}
                className="rounded"
                data-testid="input-place-bookingRequired"
              />
              <label className="text-sm text-gray-600">يتطلب حجز مسبق</label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditPlace(null); setIsNew(false); }}>إلغاء</Button>
            <Button
              onClick={() => {
                const data: Record<string, unknown> = {
                  name: placeForm.name,
                  nameAr: placeForm.nameAr,
                  category: placeForm.category || null,
                  city: placeForm.city || null,
                  googleMapsUrl: placeForm.googleMapsUrl || null,
                  directionsUrl: placeForm.directionsUrl || null,
                  officialWebsite: placeForm.officialWebsite || null,
                  bookingUrl: placeForm.bookingUrl || null,
                  bookingRequired: placeForm.bookingRequired,
                  duration: placeForm.duration || null,
                  notesAr: placeForm.notesAr || null,
                };
                if (isNew) {
                  createPlace.mutate(data);
                } else if (editPlace) {
                  updatePlace.mutate({ id: editPlace.id, data });
                }
              }}
              disabled={!placeForm.name || !placeForm.nameAr || createPlace.isPending || updatePlace.isPending}
              data-testid="button-save-place"
            >
              <Save className="w-4 h-4 ml-1" />
              {isNew ? "إضافة" : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HotelsTab() {
  const { data: allHotels, isLoading } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { toast } = useToast();
  const [editHotel, setEditHotel] = useState<HotelType | null>(null);
  const [showAddHotel, setShowAddHotel] = useState(false);
  const emptyHotelForm = {
    nameAr: "", name: "", city: "", cityAr: "", description: "",
    checkIn: "", checkOut: "", bookingRef: "", notes: "",
    mapUrl: "", officialWebsite: "", bookingUrl: "",
  };
  const [hotelForm, setHotelForm] = useState(emptyHotelForm);

  const createHotel = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/hotels", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hotels"] });
      setShowAddHotel(false);
      setHotelForm(emptyHotelForm);
      toast({ title: "تمت الإضافة" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateHotel = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/hotels/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hotels"] });
      setEditHotel(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteHotel = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/hotels/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hotels"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openEdit = (hotel: HotelType) => {
    setEditHotel(hotel);
    setHotelForm({
      nameAr: hotel.nameAr, name: hotel.name,
      city: hotel.city, cityAr: hotel.cityAr,
      description: hotel.description,
      checkIn: hotel.checkIn || "", checkOut: hotel.checkOut || "",
      bookingRef: hotel.bookingRef || "", notes: hotel.notes || "",
      mapUrl: hotel.mapUrl || "", officialWebsite: hotel.officialWebsite || "",
      bookingUrl: hotel.bookingUrl || "",
    });
  };

  const saveHotelData = () => {
    const payload: Record<string, unknown> = {
      nameAr: hotelForm.nameAr,
      name: hotelForm.name,
      city: hotelForm.city,
      cityAr: hotelForm.cityAr,
      description: hotelForm.description,
      checkIn: hotelForm.checkIn || null,
      checkOut: hotelForm.checkOut || null,
      bookingRef: hotelForm.bookingRef || null,
      notes: hotelForm.notes || null,
      mapUrl: hotelForm.mapUrl || null,
      officialWebsite: hotelForm.officialWebsite || null,
      bookingUrl: hotelForm.bookingUrl || null,
    };
    if (editHotel) {
      updateHotel.mutate({ id: editHotel.id, data: payload });
    } else {
      createHotel.mutate(payload);
    }
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  const hotelFormDialog = (
    <Dialog open={!!editHotel || showAddHotel} onOpenChange={() => { setEditHotel(null); setShowAddHotel(false); }}>
      <DialogContent dir="rtl" className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editHotel ? "تعديل الفندق" : "إضافة فندق جديد"}</DialogTitle>
          <DialogDescription>
            {editHotel ? "تعديل بيانات الفندق" : "إضافة فندق جديد للرحلة"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي</label>
              <Input value={hotelForm.nameAr} onChange={(e) => setHotelForm(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-hotel-nameAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي</label>
              <Input value={hotelForm.name} onChange={(e) => setHotelForm(p => ({ ...p, name: e.target.value }))} dir="ltr" data-testid="input-hotel-name" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">المدينة بالعربي</label>
              <Input value={hotelForm.cityAr} onChange={(e) => setHotelForm(p => ({ ...p, cityAr: e.target.value }))} data-testid="input-hotel-cityAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">المدينة بالإنجليزي</label>
              <Input value={hotelForm.city} onChange={(e) => setHotelForm(p => ({ ...p, city: e.target.value }))} dir="ltr" data-testid="input-hotel-city" />
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">الوصف</label>
            <Textarea value={hotelForm.description} onChange={(e) => setHotelForm(p => ({ ...p, description: e.target.value }))} data-testid="input-hotel-description" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">تسجيل الدخول</label>
              <Input value={hotelForm.checkIn} onChange={(e) => setHotelForm(p => ({ ...p, checkIn: e.target.value }))} placeholder="2:00 PM" data-testid="input-hotel-checkIn" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">تسجيل الخروج</label>
              <Input value={hotelForm.checkOut} onChange={(e) => setHotelForm(p => ({ ...p, checkOut: e.target.value }))} placeholder="11:00 AM" data-testid="input-hotel-checkOut" />
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">مرجع الحجز</label>
            <Input value={hotelForm.bookingRef} onChange={(e) => setHotelForm(p => ({ ...p, bookingRef: e.target.value }))} dir="ltr" data-testid="input-hotel-bookingRef" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
            <Input value={hotelForm.mapUrl} onChange={(e) => setHotelForm(p => ({ ...p, mapUrl: e.target.value }))} dir="ltr" data-testid="input-hotel-mapUrl" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
            <Input value={hotelForm.officialWebsite} onChange={(e) => setHotelForm(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" data-testid="input-hotel-officialWebsite" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
            <Input value={hotelForm.bookingUrl} onChange={(e) => setHotelForm(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" data-testid="input-hotel-bookingUrl" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
            <Textarea value={hotelForm.notes} onChange={(e) => setHotelForm(p => ({ ...p, notes: e.target.value }))} data-testid="input-hotel-notes" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setEditHotel(null); setShowAddHotel(false); }}>إلغاء</Button>
          <Button
            onClick={saveHotelData}
            disabled={updateHotel.isPending || createHotel.isPending}
            data-testid="button-save-hotel"
          >
            <Save className="w-4 h-4 ml-1" />
            حفظ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-3" data-testid="hotels-tab">
      <div className="flex justify-end">
        <Button onClick={() => { setHotelForm(emptyHotelForm); setShowAddHotel(true); }} data-testid="button-add-hotel">
          <Plus className="w-4 h-4 ml-1" />
          إضافة فندق
        </Button>
      </div>
      {allHotels?.map((hotel) => (
        <Card key={hotel.id} className="border border-gray-200" data-testid={`admin-hotel-${hotel.id}`}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                  <Hotel className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{hotel.nameAr}</p>
                  <p className="text-sm text-gray-500">{hotel.cityAr}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    {hotel.checkIn && <span>تسجيل الدخول: {hotel.checkIn}</span>}
                    {hotel.checkOut && <span>تسجيل الخروج: {hotel.checkOut}</span>}
                    {hotel.bookingRef && <span>مرجع الحجز: {hotel.bookingRef}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {hotel.officialWebsite && (
                  <a href={hotel.officialWebsite} target="_blank" rel="noreferrer" aria-label="الموقع الرسمي">
                    <Button size="sm" variant="ghost" className="text-blue-600 hover:text-blue-800" data-testid={`hotel-website-${hotel.id}`}>
                      <Globe className="w-3.5 h-3.5 ml-1" />
                      الموقع
                    </Button>
                  </a>
                )}
                {hotel.bookingUrl && (
                  <a href={hotel.bookingUrl} target="_blank" rel="noreferrer" aria-label="رابط الحجز">
                    <Button size="sm" variant="ghost" className="text-amber-600 hover:text-amber-800" data-testid={`hotel-booking-${hotel.id}`}>
                      <Ticket className="w-3.5 h-3.5 ml-1" />
                      حجز
                    </Button>
                  </a>
                )}
                <Button size="sm" variant="outline" onClick={() => openEdit(hotel)} data-testid={`edit-hotel-${hotel.id}`}>
                  <Pencil className="w-3.5 h-3.5 ml-1" />
                  تعديل
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deleteHotel.mutate(hotel.id)} disabled={deleteHotel.isPending} data-testid={`delete-hotel-${hotel.id}`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      {hotelFormDialog}
    </div>
  );
}

function BookingsAdminTab() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const { toast } = useToast();

  const updateBookingStatus = useMutation({
    mutationFn: async ({ type, id, status }: { type: string; id: number; status: string }) => {
      const endpoint = type === "activity" ? `/api/activities/${id}` : `/api/restaurants/${id}`;
      await apiRequest("PATCH", endpoint, { bookingStatus: status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      toast({ title: "تم تحديث حالة الحجز" });
    },
  });

  const getDayInfo = (dayId: number) => days?.find(d => d.id === dayId);

  type BookingRow = { type: "activity" | "restaurant"; item: Activity | Restaurant };
  const bookingItems: BookingRow[] = [
    ...(allActivities?.filter(a => a.bookingRequired).map(a => ({ type: "activity" as const, item: a })) || []),
    ...(allRestaurants?.filter(r => r.bookingRequired).map(r => ({ type: "restaurant" as const, item: r })) || []),
  ].sort((a, b) => {
    const dayA = getDayInfo(a.item.dayId);
    const dayB = getDayInfo(b.item.dayId);
    return (dayA?.dayNumber || 0) - (dayB?.dayNumber || 0);
  });

  const bookedCount = bookingItems.filter(i => i.item.bookingStatus === "booked").length;
  const pendingCount = bookingItems.filter(i => i.item.bookingStatus === "pending").length;

  return (
    <div data-testid="bookings-admin-tab">
      <div className="flex items-center gap-4 mb-4 text-sm">
        <span className="text-gray-600">إجمالي: <strong>{bookingItems.length}</strong></span>
        <Badge className="bg-green-100 text-green-700">مؤكد: {bookedCount}</Badge>
        <Badge className="bg-amber-100 text-amber-700">معلق: {pendingCount}</Badge>
        <Badge className="bg-red-100 text-red-700">لم يحجز: {bookingItems.length - bookedCount - pendingCount}</Badge>
      </div>
      {bookingItems.length === 0 ? (
        <div className="text-center py-12 text-gray-400">لا توجد عناصر تتطلب حجز</div>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="text-right w-16">اليوم</TableHead>
                <TableHead className="text-right w-20">التاريخ</TableHead>
                <TableHead className="text-right">الاسم</TableHead>
                <TableHead className="text-right w-20">النوع</TableHead>
                <TableHead className="text-right w-36">حالة الحجز</TableHead>
                <TableHead className="text-right w-20">رابط</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingItems.map(({ type, item }) => {
                const dayInfo = getDayInfo(item.dayId);
                return (
                  <TableRow key={`${type}-${item.id}`} data-testid={`booking-admin-row-${type}-${item.id}`}>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{dayInfo?.dayNumber || "?"}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-gray-500">{dayInfo?.dateStr || ""}</TableCell>
                    <TableCell>
                      <p className="font-medium text-gray-900 text-sm">{item.nameAr}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${type === "activity" ? "bg-teal-100 text-teal-700" : "bg-amber-100 text-amber-700"}`}>
                        {type === "activity" ? "فعالية" : "مطعم"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={item.bookingStatus || "none"}
                        onValueChange={(val) => updateBookingStatus.mutate({ type, id: item.id, status: val })}
                      >
                        <SelectTrigger className={`h-8 text-xs ${bookingStatusColors[item.bookingStatus || "none"]}`} data-testid={`admin-booking-status-${type}-${item.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">لم يحجز</SelectItem>
                          <SelectItem value="pending">انتظار</SelectItem>
                          <SelectItem value="booked">تم الحجز</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {item.bookingUrl && (
                          <a href={item.bookingUrl} target="_blank" rel="noreferrer" aria-label="رابط الحجز">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-teal-600" data-testid={`admin-booking-link-${type}-${item.id}`}>
                              <Ticket className="w-3.5 h-3.5" />
                            </Button>
                          </a>
                        )}
                        {item.officialWebsite && (
                          <a href={item.officialWebsite} target="_blank" rel="noreferrer" aria-label="الموقع الرسمي">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-blue-600">
                              <Globe className="w-3.5 h-3.5" />
                            </Button>
                          </a>
                        )}
                        {item.mapUrl && (
                          <a href={item.mapUrl} target="_blank" rel="noreferrer" aria-label="خريطة">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-500">
                              <Navigation className="w-3.5 h-3.5" />
                            </Button>
                          </a>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <header className="sticky top-0 z-50 bg-[#13202b] border-b border-white/10 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Logo" className="h-7 w-auto invert opacity-80" />
            <div>
              <p className="text-[9px] uppercase tracking-[0.35em] text-[#e2c36b]" dir="ltr">Honeymoon Trip</p>
              <p className="text-sm font-bold text-white">لوحة الإدارة</p>
            </div>
          </div>
          <Link href="/">
            <button className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/80 hover:bg-white/20 hover:text-white transition" data-testid="link-back-home">
              <Home className="w-3.5 h-3.5" />
              الرئيسية
            </button>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <AdminBreadcrumb />

        <Tabs defaultValue="activities" dir="rtl">
          <TabsList className="grid w-full grid-cols-6 mb-6" data-testid="admin-tabs">
            <TabsTrigger value="days" className="flex items-center gap-1.5" data-testid="tab-days">
              <Calendar className="w-4 h-4" />
              الأيام
            </TabsTrigger>
            <TabsTrigger value="activities" className="flex items-center gap-1.5" data-testid="tab-activities">
              <Compass className="w-4 h-4" />
              الفعاليات
            </TabsTrigger>
            <TabsTrigger value="restaurants" className="flex items-center gap-1.5" data-testid="tab-restaurants">
              <Utensils className="w-4 h-4" />
              المطاعم
            </TabsTrigger>
            <TabsTrigger value="places" className="flex items-center gap-1.5" data-testid="tab-places">
              <MapPin className="w-4 h-4" />
              الأماكن
            </TabsTrigger>
            <TabsTrigger value="hotels" className="flex items-center gap-1.5" data-testid="tab-hotels">
              <Hotel className="w-4 h-4" />
              الفنادق
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center gap-1.5" data-testid="tab-bookings">
              <Ticket className="w-4 h-4" />
              الحجوزات
            </TabsTrigger>
          </TabsList>

          <TabsContent value="days">
            <DaysTab />
          </TabsContent>
          <TabsContent value="activities">
            <ActivitiesTab />
          </TabsContent>
          <TabsContent value="restaurants">
            <RestaurantsTab />
          </TabsContent>
          <TabsContent value="places">
            <PlacesTab />
          </TabsContent>
          <TabsContent value="hotels">
            <HotelsTab />
          </TabsContent>
          <TabsContent value="bookings">
            <BookingsAdminTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
