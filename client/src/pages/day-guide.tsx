import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import {
  ChevronRight, ChevronLeft, MapPin, Clock, Bed, Navigation,
  CheckCircle2, ExternalLink, Utensils, Compass, Globe,
  Mountain, TreePine, Waves, Sparkles, Home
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

function getPriorityLabel(p: string | null) {
  if (p === "high") return { label: "عالية", color: "bg-red-500/20 text-red-300" };
  if (p === "medium") return { label: "متوسطة", color: "bg-amber-500/20 text-amber-300" };
  return { label: "منخفضة", color: "bg-gray-500/20 text-gray-300" };
}

function ActivityRow({ activity, accentColor }: { activity: Activity; accentColor: string }) {
  const toggleMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/activities/${activity.id}`, { completed: !activity.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
  });

  const mapsLink = activity.directionsUrl || activity.mapUrl;
  const priority = getPriorityLabel(activity.priority);

  return (
    <div
      className={`rounded-xl p-4 border transition-all ${
        activity.completed
          ? "bg-green-500/10 border-green-500/20"
          : "bg-white/[0.06] border-white/[0.08]"
      }`}
      data-testid={`activity-card-${activity.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {activity.time && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-white/[0.08] text-white/70 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {activity.time}
              </span>
            )}
            {activity.duration && (
              <span className="text-[10px] text-white/50">{activity.duration}</span>
            )}
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${priority.color}`}>
              {priority.label}
            </span>
          </div>
          <h3 className={`font-bold text-sm ${activity.completed ? "text-green-300 line-through" : "text-white/95"}`} data-testid={`text-activity-name-${activity.id}`}>
            {activity.nameAr}
          </h3>
          {activity.notes && <p className="text-white/40 text-xs mt-1 line-clamp-2">{activity.notes}</p>}
        </div>

        <button
          onClick={() => toggleMutation.mutate()}
          disabled={toggleMutation.isPending}
          className="shrink-0 p-1"
          data-testid={`button-toggle-activity-${activity.id}`}
        >
          <CheckCircle2 className={`w-7 h-7 transition-colors ${activity.completed ? "text-green-400" : "text-white/20 hover:text-white/40"}`} />
        </button>
      </div>

      <div className="flex gap-2 mt-3">
        {mapsLink && (
          <a href={mapsLink} target="_blank" rel="noreferrer">
            <Button size="sm" className="bg-[#14b8a6] hover:bg-[#0d9488] text-white h-8 text-xs gap-1.5" data-testid={`button-map-activity-${activity.id}`}>
              <Navigation className="w-3.5 h-3.5" />
              خريطة
            </Button>
          </a>
        )}
        {activity.officialWebsite && (
          <a href={activity.officialWebsite} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline" className="border-white/20 text-white/70 hover:text-white hover:bg-white/[0.08] h-8 text-xs gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              الرابط
            </Button>
          </a>
        )}
      </div>
    </div>
  );
}

function RestaurantRow({ restaurant, accentColor }: { restaurant: Restaurant; accentColor: string }) {
  const toggleMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/restaurants/${restaurant.id}`, { completed: !restaurant.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
  });

  const mapsLink = restaurant.directionsUrl || restaurant.mapUrl;

  return (
    <div
      className={`rounded-xl p-4 border transition-all ${
        restaurant.completed
          ? "bg-green-500/10 border-green-500/20"
          : "bg-white/[0.06] border-white/[0.08]"
      }`}
      data-testid={`restaurant-card-${restaurant.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge variant="secondary" className="text-[10px] bg-amber-500/20 text-amber-300">
              {restaurant.typeAr || "مطعم"}
            </Badge>
          </div>
          <h3 className={`font-bold text-sm ${restaurant.completed ? "text-green-300 line-through" : "text-white/95"}`} data-testid={`text-restaurant-name-${restaurant.id}`}>
            {restaurant.nameAr}
          </h3>
          {restaurant.notes && <p className="text-white/40 text-xs mt-1">{restaurant.notes}</p>}
        </div>

        <button
          onClick={() => toggleMutation.mutate()}
          disabled={toggleMutation.isPending}
          className="shrink-0 p-1"
          data-testid={`button-toggle-restaurant-${restaurant.id}`}
        >
          <CheckCircle2 className={`w-7 h-7 transition-colors ${restaurant.completed ? "text-green-400" : "text-white/20 hover:text-white/40"}`} />
        </button>
      </div>

      {mapsLink && (
        <div className="flex gap-2 mt-3">
          <a href={mapsLink} target="_blank" rel="noreferrer">
            <Button size="sm" className="bg-[#14b8a6] hover:bg-[#0d9488] text-white h-8 text-xs gap-1.5" data-testid={`button-map-restaurant-${restaurant.id}`}>
              <Navigation className="w-3.5 h-3.5" />
              خريطة
            </Button>
          </a>
        </div>
      )}
    </div>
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

  const totalItems = activities.length + restaurants.length;
  const completedCount = activities.filter(a => a.completed).length + restaurants.filter(r => r.completed).length;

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1923] via-[#131f2e] to-[#0f1923] pb-24" dir="rtl">
      <div className="sticky top-0 z-40 bg-[#0f1923]/90 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button size="icon" variant="ghost" className="text-white/60 hover:text-white h-8 w-8" data-testid="button-go-home">
                <Home className="w-4 h-4" />
              </Button>
            </Link>
            <Button size="icon" variant="ghost" disabled={!hasPrev} onClick={() => setLocation(`/day/${dayNumber - 1}`)} className="text-white/60 hover:text-white h-8 w-8" data-testid="button-prev-day">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide flex-1 justify-center mx-2">
            {Array.from({ length: totalDays }, (_, i) => i + 1).map((d) => (
              <Link key={d} href={`/day/${d}`}>
                <button
                  className={`min-w-[32px] h-8 rounded-full text-xs font-medium transition-all ${
                    d === dayNumber
                      ? "text-white shadow-md"
                      : "bg-white/[0.06] text-white/50 hover:bg-white/[0.1]"
                  }`}
                  style={d === dayNumber ? { backgroundColor: accentColor } : undefined}
                  data-testid={`button-day-nav-${d}`}
                >
                  {d}
                </button>
              </Link>
            ))}
          </div>

          <Button size="icon" variant="ghost" disabled={!hasNext} onClick={() => setLocation(`/day/${dayNumber + 1}`)} className="text-white/60 hover:text-white h-8 w-8" data-testid="button-next-day">
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className={`bg-gradient-to-l ${gradient} mx-4 mt-4 rounded-2xl p-5 md:p-8`} data-testid="day-header">
        <div className="flex items-start gap-3">
          <div className="bg-white/20 rounded-xl p-2.5 shrink-0">
            <ThemeIcon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-1" data-testid="text-day-title">
              اليوم {dayNumber} — {day.dateStr}
            </h1>
            <p className="text-white/80 text-sm">{day.cityAr} — {day.themeAr}</p>
            <p className="text-white/60 text-xs mt-1">{day.titleAr || day.theme}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-center shrink-0">
            <div className="text-2xl font-bold text-white">{dayNumber}</div>
            <div className="text-[10px] text-white/70">من {totalDays}</div>
          </div>
        </div>
        {totalItems > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <div className="h-1.5 flex-1 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/80 rounded-full transition-all"
                style={{ width: `${(completedCount / totalItems) * 100}%` }}
              />
            </div>
            <span className="text-white/80 text-xs font-medium shrink-0">{completedCount}/{totalItems}</span>
          </div>
        )}
      </div>

      {hotel && (
        <div className="mx-4 mt-4">
          <div className="bg-white/[0.06] border border-white/[0.08] rounded-xl p-4" data-testid="day-hotel">
            <div className="flex items-center gap-3">
              <div className="bg-white/[0.1] rounded-lg p-2 shrink-0">
                <Bed className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white/90 font-medium text-sm" data-testid="text-hotel-name">{hotel.nameAr}</p>
                <p className="text-white/50 text-xs">{hotel.cityAr}</p>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-white/40">
                  {hotel.checkIn && <span>تسجيل الدخول: {hotel.checkIn}</span>}
                  {hotel.checkOut && <span>المغادرة: {hotel.checkOut}</span>}
                  {hotel.bookingRef && <span>رقم الحجز: {hotel.bookingRef}</span>}
                </div>
              </div>
              {(hotel.directionsUrl || hotel.mapUrl) && (
                <a href={hotel.directionsUrl || hotel.mapUrl || ""} target="_blank" rel="noreferrer">
                  <Button size="sm" className="bg-white/[0.1] hover:bg-white/[0.15] text-white/80 h-9 gap-1.5 text-xs" data-testid="button-hotel-nav">
                    <Navigation className="w-3.5 h-3.5" />
                    اتجاهات
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {activities.length > 0 && (
        <div className="mx-4 mt-6">
          <TripMap activities={activities} dayId={day.id} />
        </div>
      )}

      {activities.length > 0 && (
        <div className="mx-4 mt-6" data-testid="activities-section">
          <h2 className="text-white/90 font-bold text-lg mb-4 flex items-center gap-2">
            <Compass className="w-5 h-5" style={{ color: accentColor }} />
            الفعاليات
            <span className="text-white/40 text-sm font-normal mr-auto">
              {activities.filter(a => a.completed).length}/{activities.length}
            </span>
          </h2>
          <div className="space-y-3">
            {activities.map((activity) => (
              <ActivityRow key={activity.id} activity={activity} accentColor={accentColor} />
            ))}
          </div>
        </div>
      )}

      {restaurants.length > 0 && (
        <div className="mx-4 mt-6" data-testid="restaurants-section">
          <h2 className="text-white/90 font-bold text-lg mb-4 flex items-center gap-2">
            <Utensils className="w-5 h-5 text-amber-400" />
            المطاعم
            <span className="text-white/40 text-sm font-normal mr-auto">
              {restaurants.filter(r => r.completed).length}/{restaurants.length}
            </span>
          </h2>
          <div className="space-y-3">
            {restaurants.map((restaurant) => (
              <RestaurantRow key={restaurant.id} restaurant={restaurant} accentColor={accentColor} />
            ))}
          </div>
        </div>
      )}

      {activities.length === 0 && restaurants.length === 0 && (
        <div className="mx-4 mt-6 text-center py-12 text-white/40">
          <Compass className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>لا توجد فعاليات أو مطاعم لهذا اليوم بعد</p>
        </div>
      )}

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
    </div>
  );
}
