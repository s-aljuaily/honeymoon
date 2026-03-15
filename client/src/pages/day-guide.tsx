import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronLeft, MapPin, Clock, Bed, Navigation,
  CheckCircle2, ExternalLink, Utensils, Compass, Globe,
  Mountain, TreePine, Waves, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Day, Activity, Restaurant, Hotel as HotelType } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import TripMap from "@/components/trip-map";

const themeIcons: Record<string, typeof Mountain> = {
  Adventure: Mountain, Nature: TreePine, Chilling: Waves, Exploring: Sparkles,
};
const themeColors: Record<string, string> = {
  Adventure: "#14b8a6", Nature: "#22c55e", Chilling: "#f59e0b", Exploring: "#8b5cf6",
};
const themeGradients: Record<string, string> = {
  Adventure: "from-[#14b8a6] to-[#0d9488]", Nature: "from-[#22c55e] to-[#16a34a]",
  Chilling: "from-[#f59e0b] to-[#d97706]", Exploring: "from-[#8b5cf6] to-[#7c3aed]",
};

function getBookingBadge(bookingRequired: boolean | null, bookingStatus: string | null) {
  if (!bookingRequired) return { text: "لا يحتاج حجز", color: "bg-gray-500/20 text-gray-300", icon: "○" };
  if (bookingStatus === "booked") return { text: "تم الحجز ✓", color: "bg-green-500/20 text-green-300", icon: "✓" };
  return { text: "يتطلب حجز", color: "bg-amber-500/20 text-amber-300", icon: "!" };
}

interface TimelineItem {
  id: number;
  type: "activity" | "restaurant";
  nameAr: string;
  time: string | null;
  duration: string | null;
  completed: boolean | null;
  mapUrl: string | null;
  directionsUrl: string | null;
  officialWebsite: string | null;
  bookingRequired: boolean | null;
  bookingStatus: string | null;
  bookingUrl: string | null;
  notes: string | null;
  typeAr?: string | null;
}

function TimelineEntry({ item, accentColor }: { item: TimelineItem; accentColor: string }) {
  const toggleMutation = useMutation({
    mutationFn: async () => {
      const endpoint = item.type === "activity" ? `/api/activities/${item.id}` : `/api/restaurants/${item.id}`;
      await apiRequest("PATCH", endpoint, { completed: !item.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
  });

  const booking = getBookingBadge(item.bookingRequired, item.bookingStatus);
  const mapsLink = item.directionsUrl || item.mapUrl;
  const isCompleted = item.completed;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`relative pr-8 pb-6 ${isCompleted ? "opacity-80" : ""}`}
      data-testid={`timeline-item-${item.type}-${item.id}`}
    >
      <div className="absolute right-0 top-0 w-4 flex flex-col items-center">
        <div
          className={`w-4 h-4 rounded-full border-2 shrink-0 ${isCompleted ? "bg-green-500 border-green-400" : "border-current"}`}
          style={{ borderColor: isCompleted ? undefined : accentColor, backgroundColor: isCompleted ? undefined : "transparent" }}
        />
        <div className="w-0.5 flex-1 bg-white/[0.08] mt-1" />
      </div>

      <div className={`rounded-xl p-4 transition-all ${isCompleted ? "bg-green-500/10 border border-green-500/20" : "bg-white/[0.06] border border-white/[0.08]"}`}>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {item.time && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-white/[0.08] text-white/70 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.time}
                </span>
              )}
              <Badge variant="secondary" className={`text-[10px] ${item.type === "activity" ? "bg-teal-500/20 text-teal-300" : "bg-amber-500/20 text-amber-300"}`}>
                {item.type === "activity" ? "فعالية" : (item.typeAr || "مطعم")}
              </Badge>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${booking.color}`}>
                {booking.text}
              </span>
            </div>
            <h3 className={`font-bold text-base ${isCompleted ? "text-green-300 line-through" : "text-white/95"}`}>
              {item.nameAr}
            </h3>
            {item.duration && <p className="text-white/50 text-xs mt-0.5">{item.duration}</p>}
            {item.notes && <p className="text-white/40 text-xs mt-1 line-clamp-2">{item.notes}</p>}
          </div>

          <motion.button
            onClick={() => toggleMutation.mutate()}
            disabled={toggleMutation.isPending}
            className="shrink-0 p-1"
            whileTap={{ scale: 0.85 }}
            data-testid={`timeline-toggle-${item.type}-${item.id}`}
          >
            <CheckCircle2 className={`w-7 h-7 transition-colors ${isCompleted ? "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "text-white/20 hover:text-white/40"}`} />
          </motion.button>
        </div>

        <div className="flex gap-2 mt-3">
          {mapsLink && (
            <a href={mapsLink} target="_blank" rel="noreferrer" className="flex-1">
              <Button size="sm" className="w-full bg-[#14b8a6] hover:bg-[#0d9488] text-white h-10 text-sm gap-2" data-testid={`timeline-map-${item.type}-${item.id}`}>
                <Navigation className="w-4 h-4" />
                توجه
              </Button>
            </a>
          )}
          {item.officialWebsite && (
            <a href={item.officialWebsite} target="_blank" rel="noreferrer" className="flex-1">
              <Button size="sm" variant="outline" className="w-full border-white/20 text-white/70 hover:text-white hover:bg-white/[0.08] h-10 text-sm gap-2" data-testid={`timeline-web-${item.type}-${item.id}`}>
                <Globe className="w-4 h-4" />
                الرابط
              </Button>
            </a>
          )}
          {item.bookingRequired && item.bookingStatus !== "booked" && item.bookingUrl && (
            <a href={item.bookingUrl} target="_blank" rel="noreferrer">
              <Button size="sm" variant="outline" className="border-amber-500/30 text-amber-300 hover:bg-amber-500/10 h-10 text-sm gap-1">
                <ExternalLink className="w-3.5 h-3.5" />
                احجز
              </Button>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function DayGuide() {
  const params = useParams<{ dayNumber: string }>();
  const dayNumber = parseInt(params.dayNumber || "1");
  const [, setLocation] = useLocation();

  const { data: allDays } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: day, isLoading } = useQuery<Day>({ queryKey: ["/api/days", String(dayNumber)] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });

  const hotel = hotels?.find(h => h.id === day?.hotelId);
  const activities = allActivities?.filter(a => a.dayId === day?.id) || [];
  const restaurants = allRestaurants?.filter(r => r.dayId === day?.id) || [];

  const totalDays = allDays?.length || 12;
  const hasPrev = dayNumber > 1;
  const hasNext = dayNumber < totalDays;

  const theme = day?.theme || "Adventure";
  const accentColor = themeColors[theme] || "#14b8a6";
  const gradient = themeGradients[theme] || themeGradients.Adventure;
  const ThemeIcon = themeIcons[theme] || Mountain;

  const timelineItems: TimelineItem[] = [
    ...activities.map(a => ({
      id: a.id, type: "activity" as const, nameAr: a.nameAr, time: a.time, duration: a.duration,
      completed: a.completed, mapUrl: a.mapUrl, directionsUrl: a.directionsUrl,
      officialWebsite: a.officialWebsite, bookingRequired: a.bookingRequired,
      bookingStatus: a.bookingStatus, notes: a.notes, bookingUrl: a.bookingUrl,
    })),
    ...restaurants.map(r => ({
      id: r.id, type: "restaurant" as const, nameAr: r.nameAr, time: null, duration: null,
      completed: r.completed, mapUrl: r.mapUrl, directionsUrl: r.directionsUrl,
      officialWebsite: r.officialWebsite, bookingRequired: r.bookingRequired,
      bookingStatus: r.bookingStatus, notes: r.notes, typeAr: r.typeAr, bookingUrl: r.bookingUrl,
    })),
  ].sort((a, b) => {
    if (!a.time && !b.time) return 0;
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time.localeCompare(b.time);
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0f1923] to-[#152030]">
        <div className="animate-pulse text-[#14b8a6] text-xl">جاري التحميل...</div>
      </div>
    );
  }

  if (!day) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0f1923] to-[#152030]" dir="rtl">
        <div className="text-center space-y-4">
          <div className="text-6xl text-[#14b8a6]">404</div>
          <p className="text-xl text-white/60">هذا اليوم غير موجود</p>
          <Link href="/">
            <Button data-testid="button-back-home">العودة للرئيسية</Button>
          </Link>
        </div>
      </div>
    );
  }

  const completedCount = timelineItems.filter(i => i.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1923] via-[#131f2e] to-[#0f1923] pb-24" dir="rtl">
      <div className="flex items-center justify-between px-4 py-3 sticky top-0 z-40 bg-[#0f1923]/90 backdrop-blur-xl border-b border-white/[0.06]">
        <Button size="icon" variant="ghost" disabled={!hasPrev} onClick={() => setLocation(`/day/${dayNumber - 1}`)} className="text-white/60 hover:text-white" data-testid="button-prev-day">
          <ChevronRight className="w-5 h-5" />
        </Button>
        <div className="text-center">
          <p className="text-white/90 font-bold text-sm">اليوم {dayNumber}</p>
          <p className="text-white/50 text-xs">{day.dateStr}</p>
        </div>
        <Button size="icon" variant="ghost" disabled={!hasNext} onClick={() => setLocation(`/day/${dayNumber + 1}`)} className="text-white/60 hover:text-white" data-testid="button-next-day">
          <ChevronLeft className="w-5 h-5" />
        </Button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={dayNumber}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
        >
          <div className={`bg-gradient-to-l ${gradient} mx-4 mt-4 rounded-2xl p-5 md:p-8`} data-testid="day-header">
            <div className="flex items-start gap-3">
              <div className="bg-white/20 rounded-xl p-2.5 shrink-0">
                <ThemeIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-1" data-testid="text-day-title">
                  اليوم {dayNumber} — {day.dateStr}
                </h1>
                <p className="text-white/80 text-sm">{day.titleAr || day.themeAr}</p>
                <p className="text-white/60 text-xs mt-1">{day.cityAr} — {day.theme}</p>
              </div>
            </div>
            {timelineItems.length > 0 && (
              <div className="mt-4 flex items-center gap-3">
                <div className="h-1.5 flex-1 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white/80 rounded-full transition-all"
                    style={{ width: `${(completedCount / timelineItems.length) * 100}%` }}
                  />
                </div>
                <span className="text-white/80 text-xs font-medium shrink-0">{completedCount}/{timelineItems.length}</span>
              </div>
            )}
          </div>

          {hotel && (
            <div className="mx-4 mt-4">
              <div className="bg-white/[0.06] border border-white/[0.08] rounded-xl p-4 flex items-center gap-3" data-testid="day-hotel">
                <div className="bg-white/[0.1] rounded-lg p-2 shrink-0">
                  <Bed className="w-5 h-5" style={{ color: accentColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white/90 font-medium text-sm">{hotel.nameAr}</p>
                  <p className="text-white/50 text-xs">{hotel.cityAr}</p>
                </div>
                {(hotel.directionsUrl || hotel.mapUrl) && (
                  <a href={hotel.directionsUrl || hotel.mapUrl || ""} target="_blank" rel="noreferrer">
                    <Button size="sm" className="bg-white/[0.1] hover:bg-white/[0.15] text-white/80 h-9 gap-1.5 text-xs" data-testid="button-hotel-nav">
                      <Navigation className="w-3.5 h-3.5" />
                      الفندق
                    </Button>
                  </a>
                )}
              </div>
            </div>
          )}

          {activities.length > 0 && (
            <div className="mx-4 mt-6">
              <TripMap activities={activities} dayId={day.id} />
            </div>
          )}

          <div className="mx-4 mt-6 space-y-0" data-testid="day-timeline">
            <h2 className="text-white/90 font-bold text-lg mb-4 flex items-center gap-2">
              <Compass className="w-5 h-5" style={{ color: accentColor }} />
              جدول اليوم
              <span className="text-white/40 text-sm font-normal mr-auto">{timelineItems.length} عنصر</span>
            </h2>
            {timelineItems.map((item) => (
              <TimelineEntry key={`${item.type}-${item.id}`} item={item} accentColor={accentColor} />
            ))}
            {timelineItems.length === 0 && (
              <div className="text-center py-12 text-white/40">
                <Compass className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>لا توجد فعاليات أو مطاعم لهذا اليوم بعد</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 mx-4 mt-8">
            {hasPrev && (
              <Button
                variant="outline"
                className="flex-1 border-white/15 text-white/70 hover:text-white hover:bg-white/[0.08] h-12"
                onClick={() => setLocation(`/day/${dayNumber - 1}`)}
                data-testid="button-prev-day-bottom"
              >
                <ChevronRight className="w-4 h-4 ml-1" />
                اليوم السابق
              </Button>
            )}
            {hasNext && (
              <Button
                variant="outline"
                className="flex-1 border-white/15 text-white/70 hover:text-white hover:bg-white/[0.08] h-12"
                onClick={() => setLocation(`/day/${dayNumber + 1}`)}
                data-testid="button-next-day-bottom"
              >
                اليوم التالي
                <ChevronLeft className="w-4 h-4 mr-1" />
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
