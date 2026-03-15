import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronLeft, MapPin, Clock, Hotel, Check,
  Trash2, Star, ArrowRight, Home, Utensils, Activity,
  Mountain, Waves, TreePine, Building2, Coffee, User, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Day, Activity as ActivityType, Restaurant, Hotel as HotelType } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";
import TripMap from "@/components/trip-map";

const themeIcons: Record<string, typeof Mountain> = {
  "Adventure": Mountain,
  "Nature": TreePine,
  "Chilling": Waves,
  "Exploring": Building2,
};

const themeColors: Record<string, string> = {
  "Adventure": "from-[#14b8a6] to-[#0d9488]",
  "Nature": "from-[#22c55e] to-[#16a34a]",
  "Chilling": "from-[#f59e0b] to-[#d97706]",
  "Exploring": "from-[#8b5cf6] to-[#7c3aed]",
};

function LinkifyText({ text }: { text: string }) {
  const urlRegex = /https?:\/\/[^\s]+/g;
  const parts = text.split(urlRegex);
  const urls = text.match(urlRegex) || [];

  if (urls.length === 0) return <span>{text}</span>;

  return (
    <span>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {urls[i] && (
            <a
              href={urls[i]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-[#14b8a6] hover:underline"
              onClick={(e) => e.stopPropagation()}
              data-testid={`note-link-${i}`}
            >
              <ExternalLink className="w-3 h-3 inline" />
              <span className="text-xs">رابط</span>
            </a>
          )}
        </span>
      ))}
    </span>
  );
}

function ActivityCard({ activity, onToggle, onDelete }: { activity: ActivityType; onToggle: () => void; onDelete: () => void }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="hover-elevate">
      <Card className={`transition-all ${activity.completed ? "border-green-300 bg-green-50/60" : ""}`} data-testid={`activity-card-${activity.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1">
              <motion.div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${activity.completed ? "bg-green-100" : "bg-[#e8f6f4]"}`}
                whileTap={{ scale: 0.9 }}
              >
                <Activity className={`w-5 h-5 ${activity.completed ? "text-green-600" : "text-[#14b8a6]"}`} />
              </motion.div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className={`font-bold text-[#2a5a6e] ${activity.completed ? "line-through text-green-700" : ""}`} data-testid={`text-activity-name-${activity.id}`}>
                    {activity.nameAr}
                  </h4>
                  {activity.completed && (
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">مكتمل ✓</span>
                  )}
                  {activity.addedBy && (
                    <Badge variant="secondary" className="text-xs gap-1" data-testid={`badge-added-by-${activity.id}`}>
                      <User className="w-3 h-3" />
                      {activity.addedBy}
                    </Badge>
                  )}
                </div>
                {activity.time && (
                  <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{activity.time}</span>
                    {activity.duration && <span className="mr-2">({activity.duration})</span>}
                  </div>
                )}
                {activity.notes && (
                  <p className="text-sm text-gray-500 mt-1">
                    <LinkifyText text={activity.notes} />
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {(activity.directionsUrl || activity.mapUrl) && (
                <a href={activity.directionsUrl || activity.mapUrl || ""} target="_blank" rel="noopener noreferrer">
                  <Button size="icon" variant="ghost" data-testid={`button-map-activity-${activity.id}`}>
                    <MapPin className="w-4 h-4 text-[#14b8a6]" />
                  </Button>
                </a>
              )}
              <Button size="icon" variant="ghost" onClick={onToggle} className={activity.completed ? "bg-green-100 hover:bg-green-200" : ""} data-testid={`button-toggle-activity-${activity.id}`}>
                <Check className={`w-4 h-4 ${activity.completed ? "text-green-600" : "text-gray-400"}`} />
              </Button>
              <Button size="icon" variant="ghost" onClick={onDelete} data-testid={`button-delete-activity-${activity.id}`}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>
          {activity.priority && (
            <div className="mt-2">
              <Badge variant={activity.priority === "high" ? "destructive" : "secondary"} className="text-xs">
                {activity.priority === "high" ? "عالية" : activity.priority === "medium" ? "متوسطة" : "منخفضة"}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function RestaurantCard({ restaurant, onToggle, onDelete }: { restaurant: Restaurant; onToggle: () => void; onDelete: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="hover-elevate">
      <Card className={`transition-all ${restaurant.completed ? "border-green-300 bg-green-50/60" : ""}`} data-testid={`restaurant-card-${restaurant.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1">
              <motion.div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${restaurant.completed ? "bg-green-100" : "bg-[#fef3e8]"}`}
                whileTap={{ scale: 0.9 }}
              >
                {restaurant.completed ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <Utensils className="w-5 h-5 text-[#c07830]" />
                )}
              </motion.div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className={`font-bold text-[#2a5a6e] ${restaurant.completed ? "line-through text-green-700" : ""}`} data-testid={`text-restaurant-name-${restaurant.id}`}>
                    {restaurant.nameAr}
                  </h4>
                  {restaurant.completed && (
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">تمت الزيارة ✓</span>
                  )}
                </div>
                {restaurant.typeAr && <span className="text-sm text-gray-500">{restaurant.typeAr}</span>}
                {restaurant.notes && (
                  <p className="text-sm text-gray-500 mt-1">
                    <LinkifyText text={restaurant.notes} />
                  </p>
                )}
                {restaurant.rating && restaurant.rating > 0 && (
                  <div className="flex items-center gap-0.5 mt-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= restaurant.rating! ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {(restaurant.directionsUrl || restaurant.mapUrl) && (
                <a href={restaurant.directionsUrl || restaurant.mapUrl || ""} target="_blank" rel="noopener noreferrer">
                  <Button size="icon" variant="ghost" data-testid={`button-map-restaurant-${restaurant.id}`}>
                    <MapPin className="w-4 h-4 text-[#14b8a6]" />
                  </Button>
                </a>
              )}
              <Button size="icon" variant="ghost" onClick={onToggle} className={restaurant.completed ? "bg-green-100 hover:bg-green-200" : ""} data-testid={`button-toggle-restaurant-${restaurant.id}`}>
                <Check className={`w-4 h-4 ${restaurant.completed ? "text-green-600" : "text-gray-400"}`} />
              </Button>
              <Button size="icon" variant="ghost" onClick={onDelete} data-testid={`button-delete-restaurant-${restaurant.id}`}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AddActivityDialog({ dayId }: { dayId: number }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nameAr: "", name: "", time: "", duration: "", mapUrl: "", notes: "", priority: "medium", addedBy: "سليمان" });

  const mutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/activities", { ...form, dayId, sortOrder: 0 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(dayId), "activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setOpen(false);
      setForm({ nameAr: "", name: "", time: "", duration: "", mapUrl: "", notes: "", priority: "medium", addedBy: "سليمان" });
      toast({ title: "تمت الإضافة بنجاح" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full border-dashed" data-testid="button-add-activity">
          + إضافة فعالية
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle>إضافة فعالية جديدة</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <Input placeholder="اسم الفعالية" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value, name: e.target.value })} data-testid="input-activity-name" />
          <Select value={form.addedBy} onValueChange={(v) => setForm({ ...form, addedBy: v })}>
            <SelectTrigger data-testid="select-activity-added-by">
              <SelectValue placeholder="أضيفت بواسطة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="سليمان">سليمان</SelectItem>
              <SelectItem value="إسراء">إسراء</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-3">
            <Input placeholder="الوقت (مثال: 10:00 AM)" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} data-testid="input-activity-time" />
            <Input placeholder="المدة" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} data-testid="input-activity-duration" />
          </div>
          <Input placeholder="رابط الخريطة" value={form.mapUrl} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} data-testid="input-activity-map" />
          <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
            <SelectTrigger data-testid="select-activity-priority">
              <SelectValue placeholder="الأولوية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">عالية</SelectItem>
              <SelectItem value="medium">متوسطة</SelectItem>
              <SelectItem value="low">منخفضة</SelectItem>
            </SelectContent>
          </Select>
          <Textarea placeholder="ملاحظات" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="input-activity-notes" />
          <Button className="w-full" onClick={() => mutation.mutate()} disabled={!form.nameAr || mutation.isPending} data-testid="button-save-activity">
            {mutation.isPending ? "جاري الحفظ..." : "حفظ"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddRestaurantDialog({ dayId }: { dayId: number }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nameAr: "", name: "", typeAr: "", type: "", mapUrl: "", notes: "" });

  const mutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/restaurants", { ...form, dayId, sortOrder: 0 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(dayId), "restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setOpen(false);
      setForm({ nameAr: "", name: "", typeAr: "", type: "", mapUrl: "", notes: "" });
      toast({ title: "تمت الإضافة بنجاح" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full border-dashed" data-testid="button-add-restaurant">
          + إضافة مطعم
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle>إضافة مطعم جديد</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <Input placeholder="اسم المطعم" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value, name: e.target.value })} data-testid="input-restaurant-name" />
          <Input placeholder="نوع المطعم" value={form.typeAr} onChange={(e) => setForm({ ...form, typeAr: e.target.value, type: e.target.value })} data-testid="input-restaurant-type" />
          <Input placeholder="رابط الخريطة" value={form.mapUrl} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} data-testid="input-restaurant-map" />
          <Textarea placeholder="ملاحظات" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="input-restaurant-notes" />
          <Button className="w-full" onClick={() => mutation.mutate()} disabled={!form.nameAr || mutation.isPending} data-testid="button-save-restaurant">
            {mutation.isPending ? "جاري الحفظ..." : "حفظ"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Dashboard() {
  const params = useParams<{ dayNumber: string }>();
  const dayNumber = parseInt(params.dayNumber || "1");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: allDays } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: day, isLoading: dayLoading } = useQuery<Day>({ queryKey: ["/api/days", String(dayNumber)] });
  const { data: hotel } = useQuery<HotelType>({
    queryKey: ["/api/hotels", String(day?.hotelId)],
    enabled: !!day?.hotelId,
  });
  const { data: activities } = useQuery<ActivityType[]>({
    queryKey: ["/api/days", String(day?.id), "activities"],
    enabled: !!day?.id,
  });
  const { data: restaurants } = useQuery<Restaurant[]>({
    queryKey: ["/api/days", String(day?.id), "restaurants"],
    enabled: !!day?.id,
  });

  const toggleActivity = useMutation({
    mutationFn: async (activity: ActivityType) => {
      await apiRequest("PATCH", `/api/activities/${activity.id}`, { completed: !activity.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(day?.id), "activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
  });

  const deleteActivity = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/activities/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(day?.id), "activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "تم الحذف" });
    },
  });

  const toggleRestaurant = useMutation({
    mutationFn: async (restaurant: Restaurant) => {
      await apiRequest("PATCH", `/api/restaurants/${restaurant.id}`, { completed: !restaurant.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(day?.id), "restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
  });

  const deleteRestaurant = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/restaurants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(day?.id), "restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      toast({ title: "تم الحذف" });
    },
  });

  const totalDays = allDays?.length || 12;
  const hasPrev = dayNumber > 1;
  const hasNext = dayNumber < totalDays;

  const ThemeIcon = themeIcons[day?.theme || "Adventure"] || Mountain;
  const themeColor = themeColors[day?.theme || "Adventure"] || themeColors.Adventure;

  if (dayLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8]">
        <div className="animate-pulse text-[#14b8a6] text-xl">جاري التحميل...</div>
      </div>
    );
  }

  if (!day && !dayLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8]" dir="rtl">
        <div className="text-center space-y-4">
          <div className="text-6xl text-[#14b8a6]">404</div>
          <p className="text-xl text-[#5a7a8a]">هذا اليوم غير موجود</p>
          <Link href="/dashboard">
            <Button data-testid="button-back-dashboard">العودة للوحة التخطيط</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0 bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8]" dir="rtl">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200/30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button size="icon" variant="ghost" data-testid="button-go-home">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <img src={logoImg} alt="Logo" className="h-8 w-auto" data-testid="dashboard-logo" />
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1 justify-center">
            {Array.from({ length: totalDays }, (_, i) => i + 1).map((d) => (
              <Link key={d} href={`/dashboard/${d}`}>
                <button
                  className={`min-w-[36px] h-9 rounded-full text-sm font-medium transition-all ${d === dayNumber
                    ? "bg-[#14b8a6] text-white shadow-md shadow-[#14b8a6]/20"
                    : "bg-white/70 text-[#5a7a8a] hover:bg-white"
                  }`}
                  data-testid={`button-day-nav-${d}`}
                >
                  {d}
                </button>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Button size="icon" variant="ghost" disabled={!hasPrev} onClick={() => setLocation(`/dashboard/${dayNumber - 1}`)} data-testid="button-prev-day">
              <ChevronRight className="w-5 h-5" />
            </Button>
            <Button size="icon" variant="ghost" disabled={!hasNext} onClick={() => setLocation(`/dashboard/${dayNumber + 1}`)} data-testid="button-next-day">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={dayNumber}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="max-w-5xl mx-auto px-4 py-6 space-y-6"
        >
          <div className={`bg-gradient-to-l ${themeColor} rounded-2xl p-6 md:p-8 text-white shadow-lg`} data-testid="day-header">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <ThemeIcon className="w-6 h-6" />
                  <Badge variant="secondary" className="text-xs">لوحة التخطيط</Badge>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-day-title">
                  اليوم {dayNumber} - {day?.cityAr}
                </h1>
                <p className="text-white/85 text-lg">{day?.dateStr}</p>
                <p className="text-white/65 text-sm mt-1">{day?.themeAr} - {day?.theme}</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl px-5 py-3 text-center">
                <div className="text-4xl font-bold">{dayNumber}</div>
                <div className="text-xs text-white/80">من {totalDays}</div>
              </div>
            </div>
          </div>

          {hotel && (
            <Card className="border-0 bg-white/90 backdrop-blur-sm shadow-sm" data-testid="hotel-section">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <div className="flex items-center gap-2">
                  <Hotel className="w-5 h-5 text-[#14b8a6]" />
                  <h2 className="text-xl font-bold text-[#2a5a6e]">الفندق</h2>
                  <Badge variant="secondary" className="text-xs">ثابت</Badge>
                </div>
                {(hotel.directionsUrl || hotel.mapUrl) && (
                  <a href={hotel.directionsUrl || hotel.mapUrl || ""} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" data-testid="button-hotel-map">
                      <MapPin className="w-4 h-4 ml-1" /> التوجه للفندق
                    </Button>
                  </a>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-[#2a5a6e]" data-testid="text-hotel-name">
                    {hotel.nameAr} - {hotel.name}
                  </h3>
                  <p className="text-gray-500 text-sm">{hotel.description}</p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {hotel.checkIn && (
                      <div className="flex items-center gap-1 text-gray-500">
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>الوصول: {hotel.checkIn}</span>
                      </div>
                    )}
                    {hotel.checkOut && (
                      <div className="flex items-center gap-1 text-gray-500">
                        <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                        <span>المغادرة: {hotel.checkOut}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activities && activities.length > 0 && (
            <div data-testid="map-section">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-[#14b8a6]" />
                <h2 className="text-xl font-bold text-[#2a5a6e]">الخريطة</h2>
              </div>
              <TripMap activities={activities} dayId={day?.id} />
            </div>
          )}

          <div data-testid="activities-section">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-[#14b8a6]" />
              <h2 className="text-xl font-bold text-[#2a5a6e]">الفعاليات</h2>
              {activities && activities.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {activities.filter((a) => a.completed).length}/{activities.length}
                </Badge>
              )}
            </div>
            <div className="space-y-3">
              <AnimatePresence>
                {activities?.map((a) => (
                  <ActivityCard
                    key={a.id}
                    activity={a}
                    onToggle={() => toggleActivity.mutate(a)}
                    onDelete={() => deleteActivity.mutate(a.id)}
                  />
                ))}
              </AnimatePresence>
              {(!activities || activities.length === 0) && (
                <div className="text-center py-8 text-gray-400">لا توجد فعاليات بعد</div>
              )}
              {day && <AddActivityDialog dayId={day.id} />}
            </div>
          </div>

          <div data-testid="restaurants-section">
            <div className="flex items-center gap-2 mb-4">
              <Coffee className="w-5 h-5 text-[#c07830]" />
              <h2 className="text-xl font-bold text-[#2a5a6e]">المطاعم</h2>
              {restaurants && restaurants.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {restaurants.filter((r) => r.completed).length}/{restaurants.length}
                </Badge>
              )}
            </div>
            <div className="space-y-3">
              {restaurants?.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} onToggle={() => toggleRestaurant.mutate(r)} onDelete={() => deleteRestaurant.mutate(r.id)} />
              ))}
              {(!restaurants || restaurants.length === 0) && (
                <div className="text-center py-8 text-gray-400">لا توجد مطاعم بعد</div>
              )}
              {day && <AddRestaurantDialog dayId={day.id} />}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
