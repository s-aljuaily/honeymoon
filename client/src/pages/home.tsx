import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Calendar, MapPin, Plane, Heart, ChevronDown,
  Compass, Mountain, TreePine, Sparkles, Waves,
  Hotel as HotelIcon, Utensils, Bed,
  Navigation, Globe, Link2, Trophy,
  CircleDot, CheckCircle2, Plus, Minus, Sun, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Day, Hotel as HotelType, Activity, Restaurant } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";
import bgImg from "@assets/سفرة_الاحلام_وجمال_الارواح_(43_x_29.7_بوصة)_(49_x_29.7_بوصة)_1772359454508.png";
import { useEffect, useState, useRef, useMemo } from "react";

const URL_REGEX = /https?:\/\/[^\s]+/g;

function extractUrls(text: string): string[] {
  return text.match(URL_REGEX) || [];
}

const romanticQuotes = [
  "كل لحظة معك هي بداية حكاية جديدة من الحب",
  "في عينيك أجد وطناً لا يشبه أي مكان آخر",
  "الحب ليس وجهة نصل إليها، بل رحلة نعيشها معاً",
  "أنتِ الرحلة الأجمل التي لم أخطط لها يوماً",
  "معك، كل غروب شمس يصبح لوحة فنية",
  "قلبي يسافر إليك قبل أن تحملني الطائرة",
  "في كل مدينة نزورها، أكتشف جمالك من جديد",
  "رحلتنا ليست على الخريطة فقط، بل في قلوبنا أيضاً",
  "أجمل المغامرات هي تلك التي نخوضها يداً بيد",
  "معك تصبح كل وجهة منزلاً وكل لحظة ذكرى",
  "السفر معك يعلمني أن السعادة ليست مكاناً بل شخصاً",
  "كل طريق نسلكه معاً يقودنا إلى قصة حب جديدة",
  "أنتِ البوصلة التي تقودني إلى أجمل الأماكن",
];

function getDailyQuote() {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return romanticQuotes[dayOfYear % romanticQuotes.length];
}

function CountdownTimer() {
  const targetDate = new Date("2026-04-20T00:00:00");
  const [timeLeft, setTimeLeft] = useState(getTimeLeft());

  function getTimeLeft() {
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  const units = [
    { label: "ثانية", value: timeLeft.seconds },
    { label: "دقيقة", value: timeLeft.minutes },
    { label: "ساعة", value: timeLeft.hours },
    { label: "يوم", value: timeLeft.days },
  ];

  return (
    <div className="flex gap-3 md:gap-5 justify-center" data-testid="countdown-timer">
      {units.map((unit) => (
        <div key={unit.label} className="text-center">
          <div className="bg-white/15 backdrop-blur-md rounded-2xl px-4 py-3 md:px-6 md:py-4 min-w-[65px] md:min-w-[90px] border border-white/25 shadow-lg">
            <span className="text-3xl md:text-5xl font-bold text-white tabular-nums">{String(unit.value).padStart(2, "0")}</span>
          </div>
          <span className="text-xs md:text-sm text-white/80 mt-2 block font-medium">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

function AnimatedCounter({ target, suffix = "" }: { target: number | string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !started) setStarted(true); },
      { threshold: 0.5 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started || typeof target !== "number") return;
    if (hasAnimated.current) {
      setCount(target);
      return;
    }
    hasAnimated.current = true;
    let frame: number;
    const duration = 1500;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started, target]);

  return (
    <div ref={ref} className="text-4xl md:text-6xl font-bold text-white tabular-nums">
      {typeof target === "number" ? count : target}{suffix}
    </div>
  );
}

function TripProgressBar({ completedActivities, totalActivities, completedRestaurants, totalRestaurants }: {
  completedActivities: number; totalActivities: number; completedRestaurants: number; totalRestaurants: number;
}) {
  const total = totalActivities + totalRestaurants;
  const completed = completedActivities + completedRestaurants;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="max-w-4xl mx-auto px-4"
      data-testid="trip-progress-bar"
    >
      <div className="bg-white/[0.10] backdrop-blur-sm rounded-2xl p-6 border border-white/[0.15]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span className="text-white/90 font-medium text-sm">تقدم الرحلة</span>
          </div>
          <span className="text-2xl font-bold text-white">{percentage}%</span>
        </div>
        <div className="h-3 bg-white/[0.10] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #14b8a6, #22c55e, #f59e0b, #8b5cf6)" }}
            initial={{ width: 0 }}
            whileInView={{ width: `${percentage}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between mt-3 text-xs text-white/70">
          <span className="flex items-center gap-1"><Compass className="w-3 h-3" /> {completedActivities}/{totalActivities} فعالية</span>
          <span className="flex items-center gap-1"><Utensils className="w-3 h-3" /> {completedRestaurants}/{totalRestaurants} مطعم</span>
        </div>
      </div>
    </motion.div>
  );
}

function FullTripMap({ activities }: { activities: Activity[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const activitiesWithCoords = activities.filter((a) => a.latitude && a.longitude);

  useEffect(() => {
    if (!mapRef.current || activitiesWithCoords.length === 0) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    let cancelled = false;
    const initMap = async () => {
      const leaflet = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !mapRef.current) return;
      const bounds = activitiesWithCoords.map((a) => [a.latitude!, a.longitude!] as [number, number]);
      const map = leaflet.map(mapRef.current, { center: [-33.9, 22.5], zoom: 8, scrollWheelZoom: true, zoomControl: false });
      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);
      leaflet.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", { attribution: '&copy; OSM &copy; CARTO', maxZoom: 19 }).addTo(map);

      const dayToColor: Record<number, string> = {};
      const palette = ["#14b8a6", "#22c55e", "#f59e0b", "#8b5cf6"];
      const dayIds = Array.from(new Set(activitiesWithCoords.map(a => a.dayId))).sort((a, b) => a - b);
      dayIds.forEach((did, i) => { dayToColor[did] = palette[Math.min(Math.floor(i / 3), palette.length - 1)]; });

      activitiesWithCoords.forEach((activity) => {
        const color = dayToColor[activity.dayId] || "#14b8a6";
        const completed = activity.completed;
        const icon = leaflet.divIcon({
          className: "map-pin-hover",
          html: `<div style="background:${completed ? '#22c55e' : color};width:32px;height:32px;border-radius:50%;border:3px solid white;box-shadow:0 2px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white;${completed ? 'box-shadow:0 0 16px rgba(34,197,94,0.5);' : ''}">
            ${completed ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="white" stroke-width="3" fill="none"/></svg>' : ''}
          </div>`,
          iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -18],
        });
        const popupEl = document.createElement("div");
        popupEl.style.cssText = "text-align:center;direction:rtl;font-family:Tajawal,sans-serif;padding:8px 4px;min-width:150px;";
        if (completed) {
          const badge = document.createElement("div");
          badge.style.cssText = "background:#dcfce7;color:#16a34a;font-size:11px;padding:3px 10px;border-radius:10px;display:inline-block;margin-bottom:6px;font-weight:600;";
          badge.textContent = "✓ تمت الزيارة";
          popupEl.appendChild(badge);
          popupEl.appendChild(document.createElement("br"));
        }
        const strong = document.createElement("strong");
        strong.style.cssText = "font-size:14px;color:#1e293b;";
        strong.textContent = activity.nameAr;
        popupEl.appendChild(strong);
        if (activity.time) {
          popupEl.appendChild(document.createElement("br"));
          const ts = document.createElement("span");
          ts.style.cssText = "color:#64748b;font-size:12px;";
          ts.textContent = activity.time;
          popupEl.appendChild(ts);
        }
        if (activity.directionsUrl || activity.mapUrl) {
          popupEl.appendChild(document.createElement("br"));
          const link = document.createElement("a");
          link.href = activity.directionsUrl || activity.mapUrl || "";
          link.target = "_blank";
          link.rel = "noreferrer";
          link.style.cssText = "display:inline-flex;align-items:center;gap:4px;margin-top:6px;color:#14b8a6;font-size:12px;font-weight:600;text-decoration:none;background:#f0fdfa;padding:4px 10px;border-radius:8px;";
          link.textContent = "🧭 الاتجاهات";
          popupEl.appendChild(link);
        }
        leaflet.marker([activity.latitude!, activity.longitude!], { icon }).addTo(map).bindPopup(popupEl);
      });
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [50, 50] });

      const sortedByDay = [...activitiesWithCoords].sort((a, b) => a.dayId - b.dayId);
      const routeByStation: Record<string, [number, number][]> = {};
      sortedByDay.forEach(a => {
        const color = dayToColor[a.dayId] || "#14b8a6";
        if (!routeByStation[color]) routeByStation[color] = [];
        routeByStation[color].push([a.latitude!, a.longitude!]);
      });
      Object.entries(routeByStation).forEach(([color, points]) => {
        if (points.length > 1) {
          leaflet.polyline(points, { color, weight: 3, opacity: 0.6, dashArray: "8, 8" }).addTo(map);
        }
      });

      const allRoutePoints: [number, number][] = sortedByDay.map(a => [a.latitude!, a.longitude!]);
      if (allRoutePoints.length > 1) {
        leaflet.polyline(allRoutePoints, { color: "#94a3b8", weight: 1.5, opacity: 0.3, dashArray: "4, 6" }).addTo(map);
      }

      mapInstanceRef.current = map;
    };
    initMap();
    return () => { cancelled = true; if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; } };
  }, [activitiesWithCoords.length, activitiesWithCoords.map(a => `${a.id}-${a.completed}`).join(",")]);

  if (activities.length > 0 && activitiesWithCoords.length === 0) {
    return (
      <div className="w-full flex items-center justify-center bg-white/[0.08] rounded-2xl" style={{ minHeight: "500px" }}>
        <div className="text-center">
          <MapPin className="w-10 h-10 text-white/50 mx-auto mb-3" />
          <p className="text-white/60 text-sm">لا توجد إحداثيات للفعاليات حالياً</p>
        </div>
      </div>
    );
  }
  if (activitiesWithCoords.length === 0) {
    return (
      <div className="w-full flex items-center justify-center bg-white/[0.08] rounded-2xl" style={{ minHeight: "500px" }}>
        <div className="text-center">
          <MapPin className="w-10 h-10 text-white/50 mx-auto mb-3 animate-pulse" />
          <p className="text-white/60 text-sm">جاري تحميل الخريطة...</p>
        </div>
      </div>
    );
  }
  return <div ref={mapRef} className="w-full h-full rounded-2xl" style={{ minHeight: "500px" }} />;
}

interface StationConfig {
  hotelId: number;
  dayNumbers: number[];
  theme: string;
  themeAr: string;
  themeIcon: any;
  gradient: string;
  accentColor: string;
  glowColor: string;
  description: string;
}

const stationConfigs: StationConfig[] = [
  { hotelId: 1, dayNumbers: [1, 2, 3, 4], theme: "ADVENTURE", themeAr: "المغامرة", themeIcon: Mountain, gradient: "from-[#14b8a6] to-[#0d9488]", accentColor: "#14b8a6", glowColor: "rgba(20,184,166,0.2)", description: "اكتشف قمم جبل الطاولة وسحر كيب تاون" },
  { hotelId: 2, dayNumbers: [5], theme: "NATURE", themeAr: "الطبيعة", themeIcon: TreePine, gradient: "from-[#22c55e] to-[#16a34a]", accentColor: "#22c55e", glowColor: "rgba(34,197,94,0.2)", description: "استمتع بجمال الطبيعة البرية الأفريقية" },
  { hotelId: 3, dayNumbers: [6, 7, 8, 9], theme: "CHILLING", themeAr: "الاسترخاء", themeIcon: Waves, gradient: "from-[#f59e0b] to-[#d97706]", accentColor: "#f59e0b", glowColor: "rgba(245,158,11,0.2)", description: "استرخِ على شواطئ المحيط الهندي الدافئة" },
  { hotelId: 4, dayNumbers: [10, 11, 12], theme: "EXPLORING", themeAr: "الاستكشاف", themeIcon: Sparkles, gradient: "from-[#8b5cf6] to-[#7c3aed]", accentColor: "#8b5cf6", glowColor: "rgba(139,92,246,0.2)", description: "استكشف أسرار المدينة وثقافتها الفريدة" },
];

function InteractiveActivity({ activity, accentColor }: { activity: Activity; accentColor: string }) {
  const toggleMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/activities/${activity.id}`, { completed: !activity.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(activity.dayId), "activities"] });
    },
  });

  const noteUrls = activity.notes ? extractUrls(activity.notes) : [];

  return (
    <div
      className={`flex items-center gap-2 py-2.5 px-3 rounded-lg transition-all duration-300 group ${
        activity.completed
          ? "bg-green-500/25 hover:bg-green-500/30"
          : "hover:bg-white/[0.10]"
      } ${toggleMutation.isPending ? "opacity-50 scale-95" : ""}`}
      data-testid={`activity-item-${activity.id}`}
    >
      <motion.button
        onClick={() => toggleMutation.mutate()}
        disabled={toggleMutation.isPending}
        className="shrink-0 p-0.5 transition-transform active:scale-90"
        whileTap={{ scale: 0.85 }}
        data-testid={`activity-toggle-${activity.id}`}
      >
        {activity.completed ? (
          <CheckCircle2 className="w-6 h-6 text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
        ) : (
          <CircleDot className="w-5 h-5 opacity-60 group-hover:opacity-90 transition-opacity" style={{ color: accentColor }} />
        )}
      </motion.button>
      <div className="flex-1 min-w-0 text-right">
        <span className={`text-sm block transition-all ${activity.completed ? "text-green-300 line-through" : "text-white/90 group-hover:text-white"}`}>
          {activity.nameAr}
        </span>
        {activity.notes && !noteUrls.length && (
          <span className="text-[10px] text-white/50 block truncate">{activity.notes}</span>
        )}
      </div>
      {activity.time && (
        <span className="text-[10px] text-white/65 shrink-0 bg-white/[0.10] px-2 py-0.5 rounded-md font-medium">{activity.time}</span>
      )}
      {noteUrls.length > 0 && (
        <a
          href={noteUrls[0]}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-blue-400/80 hover:text-blue-400 transition-colors"
          data-testid={`activity-note-link-${activity.id}`}
        >
          <Link2 className="w-3.5 h-3.5" />
        </a>
      )}
      {(activity.directionsUrl || activity.mapUrl) && (
        <a
          href={activity.directionsUrl || activity.mapUrl || ""}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-white/55 hover:text-white/90 transition-colors"
          data-testid={`activity-map-${activity.id}`}
        >
          <Navigation className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}

function InteractiveRestaurant({ restaurant, accentColor }: { restaurant: Restaurant; accentColor: string }) {
  const toggleMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/restaurants/${restaurant.id}`, { completed: !restaurant.completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/days", String(restaurant.dayId), "restaurants"] });
    },
  });

  return (
    <div
      className={`flex items-center gap-2 py-2.5 px-3 rounded-lg transition-all duration-300 group ${
        restaurant.completed
          ? "bg-green-500/25 hover:bg-green-500/30"
          : "hover:bg-white/[0.10]"
      } ${toggleMutation.isPending ? "opacity-50 scale-95" : ""}`}
      data-testid={`restaurant-item-${restaurant.id}`}
    >
      <motion.button
        onClick={() => toggleMutation.mutate()}
        disabled={toggleMutation.isPending}
        className="shrink-0 p-0.5 transition-transform active:scale-90"
        whileTap={{ scale: 0.85 }}
        data-testid={`restaurant-toggle-${restaurant.id}`}
      >
        {restaurant.completed ? (
          <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500 }}>
            <CheckCircle2 className="w-6 h-6 text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
          </motion.div>
        ) : (
          <Utensils className="w-4 h-4 text-amber-400/70 group-hover:text-amber-400 transition-opacity" />
        )}
      </motion.button>
      <span className={`text-sm flex-1 text-right transition-all ${restaurant.completed ? "text-green-300 line-through" : "text-white/90 group-hover:text-white"}`}>
        {restaurant.nameAr}
      </span>
      {restaurant.typeAr && (
        <span className="text-[10px] text-white/55 shrink-0 bg-white/[0.10] px-2 py-0.5 rounded-md">{restaurant.typeAr}</span>
      )}
      {(restaurant.directionsUrl || restaurant.mapUrl) && (
        <a
          href={restaurant.directionsUrl || restaurant.mapUrl || ""}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-white/55 hover:text-white/90 transition-colors"
          data-testid={`restaurant-map-${restaurant.id}`}
        >
          <Navigation className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}

function ExpandableDay({
  day, hotel, activities, restaurants, accentColor
}: {
  day: Day; hotel?: HotelType; activities: Activity[]; restaurants: Restaurant[]; accentColor: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const completedAct = activities.filter(a => a.completed).length;
  const completedRest = restaurants.filter(r => r.completed).length;
  const totalItems = activities.length + restaurants.length;
  const completedItems = completedAct + completedRest;
  const allDone = totalItems > 0 && completedItems === totalItems;

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-300"
      style={{ borderRight: `4px solid ${accentColor}`, background: expanded ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.06)" }}
      data-testid={`day-expand-${day.dayNumber}`}
    >
      <div className="flex items-center gap-3 p-3 md:p-4 cursor-pointer hover:bg-white/[0.08] transition-colors" onClick={() => setExpanded(!expanded)} data-testid={`day-row-${day.dayNumber}`}>
        <div className="rounded-xl w-12 h-12 flex flex-col items-center justify-center shrink-0" style={{ backgroundColor: accentColor + "40" }}>
          <span className="text-lg font-bold" style={{ color: accentColor }}>{day.dayNumber}</span>
          <span className="text-[9px] text-white/70">يوم</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white/95 font-medium text-sm">{day.cityAr}</span>
            <span className="text-white/40 text-xs">|</span>
            <span className="text-white/70 text-xs">{day.dateStr}</span>
            {allDone && <span className="text-[10px] bg-green-500/30 text-green-300 px-2 py-0.5 rounded-full font-medium animate-pulse-glow">✓ مكتمل</span>}
          </div>
          <div className="flex items-center gap-3 mt-1">
            {activities.length > 0 && (
              <span className="text-white/70 text-xs flex items-center gap-1">
                <Compass className="w-3 h-3" />
                <span className={completedAct === activities.length && activities.length > 0 ? "text-green-400 font-medium" : ""}>{completedAct}/{activities.length}</span>
              </span>
            )}
            {restaurants.length > 0 && (
              <span className="text-white/70 text-xs flex items-center gap-1">
                <Utensils className="w-3 h-3" />
                <span className={completedRest === restaurants.length && restaurants.length > 0 ? "text-green-400 font-medium" : ""}>{completedRest}/{restaurants.length}</span>
              </span>
            )}
            {hotel && (
              <span className="text-white/60 text-xs flex items-center gap-1">
                <Bed className="w-3 h-3" />
                {hotel.nameAr}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href={`/dashboard/${day.dayNumber}`}>
            <Button size="sm" variant="ghost" className="text-white/70 hover:text-white hover:bg-white/[0.12] h-8 px-2 text-xs border border-white/15" data-testid={`day-link-${day.dayNumber}`} onClick={(e: React.MouseEvent) => e.stopPropagation()}>
              تعديل
            </Button>
          </Link>
          <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} className="text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/[0.10]" data-testid={`day-toggle-${day.dayNumber}`}>
            {expanded ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="border-t border-white/[0.12] p-4"
        >
          {hotel && (
            <div className="flex items-center gap-3 p-3 rounded-lg mb-4" style={{ backgroundColor: accentColor + "25" }}>
              <Bed className="w-5 h-5 shrink-0" style={{ color: accentColor }} />
              <div className="flex-1">
                <p className="text-white/95 text-sm font-medium">{hotel.nameAr}</p>
                <p className="text-white/65 text-xs">{hotel.cityAr}</p>
              </div>
              {(hotel.directionsUrl || hotel.mapUrl) && (
                <a href={hotel.directionsUrl || hotel.mapUrl || ""} target="_blank" rel="noreferrer" className="text-white/60 hover:text-white/90 p-1 rounded-md hover:bg-white/[0.12]">
                  <Navigation className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
          {activities.length > 0 && (
            <div className="mb-3">
              <p className="text-white/80 text-xs font-medium mb-2 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> الفعاليات ({completedAct}/{activities.length})
              </p>
              <div className="space-y-0.5">
                {activities.map(a => (
                  <InteractiveActivity key={a.id} activity={a} accentColor={accentColor} />
                ))}
              </div>
            </div>
          )}
          {restaurants.length > 0 && (
            <div>
              <p className="text-white/80 text-xs font-medium mb-2 flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5" /> المطاعم ({completedRest}/{restaurants.length})
              </p>
              <div className="space-y-0.5">
                {restaurants.map(r => (
                  <InteractiveRestaurant key={r.id} restaurant={r} accentColor={accentColor} />
                ))}
              </div>
            </div>
          )}
          {activities.length === 0 && restaurants.length === 0 && (
            <p className="text-white/50 text-sm text-center py-4">لا توجد فعاليات أو مطاعم بعد</p>
          )}
        </motion.div>
      )}
    </div>
  );
}

function SectionDivider() {
  return (
    <div className="flex items-center justify-center py-3">
      <div className="h-px w-32 bg-gradient-to-l from-transparent via-white/30 to-transparent" />
      <div className="w-1.5 h-1.5 rounded-full bg-white/35 mx-4" />
      <div className="h-px w-32 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
    </div>
  );
}

const sectionVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
};
const staggerChildren = {
  visible: { transition: { staggerChildren: 0.1 } },
};
const childVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Home() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  const stations = useMemo(() => {
    if (!days || !hotels || !allActivities || !allRestaurants) return [];
    return stationConfigs.map((config) => {
      const stationDays = days.filter(d => config.dayNumbers.includes(d.dayNumber)).sort((a, b) => a.dayNumber - b.dayNumber);
      const hotel = hotels.find(h => h.id === config.hotelId);
      const dayIds = stationDays.map(d => d.id);
      const activities = allActivities.filter(a => dayIds.includes(a.dayId));
      const restaurants = allRestaurants.filter(r => dayIds.includes(r.dayId));
      const completedActivities = activities.filter(a => a.completed).length;
      const completedRestaurants = restaurants.filter(r => r.completed).length;
      return { ...config, stationDays, hotel, activities, restaurants, completedActivities, completedRestaurants };
    });
  }, [days, hotels, allActivities, allRestaurants]);

  const totalActivities = allActivities?.length || 0;
  const totalRestaurants = allRestaurants?.length || 0;
  const completedActivities = allActivities?.filter(a => a.completed).length || 0;
  const completedRestaurants = allRestaurants?.filter(r => r.completed).length || 0;

  return (
    <div className="bg-gradient-to-b from-[#0f1923] via-[#162233] to-[#0f1923] overflow-x-hidden pb-20" dir="rtl">

      <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ position: "relative" }} data-testid="hero-section">
        <motion.div className="absolute inset-0" style={{ scale: heroScale }}>
          <img src={bgImg} alt="Background" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/35 to-[#0f1923]" />
        </motion.div>
        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.img
            src={logoImg} alt="سليمان وإسراء"
            className="w-36 md:w-52 mx-auto mb-8 invert drop-shadow-2xl"
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 1, ease: "easeOut" }}
            data-testid="logo-image"
          />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <span className="text-white/80 text-sm md:text-base tracking-[0.3em] uppercase">20 أبريل — 2 مايو 2026</span>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
            className="text-lg md:text-2xl text-[#2dd4bf] mb-3 mt-4 font-light">
            سفرة الأحلام وجمال الأرواح
          </motion.h2>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-10 leading-tight">
            شهر عسل في
            <br />
            <span className="bg-gradient-to-l from-[#2dd4bf] to-[#14b8a6] bg-clip-text text-transparent">جنوب أفريقيا</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
            <CountdownTimer />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }} className="mt-10 flex gap-4 justify-center flex-wrap">
            <Link href="/day/1">
              <Button size="lg" className="bg-[#14b8a6] hover:bg-[#0d9488] text-white text-lg px-10 py-7 rounded-full shadow-lg shadow-[#14b8a6]/30" data-testid="button-day-guide">
                <Calendar className="w-5 h-5 ml-2" />
                دليل الأيام
              </Button>
            </Link>
            <Link href="/love-messages">
              <Button size="lg" variant="outline" className="text-white border-white/30 text-lg px-10 py-7 rounded-full bg-white/[0.10] backdrop-blur-sm hover:bg-white/20" data-testid="button-love-messages">
                <Heart className="w-5 h-5 ml-2" />
                رسائل حب
              </Button>
            </Link>
          </motion.div>
        </motion.div>
        <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20" animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <ChevronDown className="w-8 h-8 text-white/60" />
        </motion.div>
      </div>

      <div className="py-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto px-4 text-center"
        >
          <div className="bg-white/[0.08] backdrop-blur-sm rounded-2xl p-5 border border-white/[0.12]">
            <Star className="w-5 h-5 text-amber-400 mx-auto mb-2" />
            <p className="text-white/80 text-base md:text-lg font-light leading-relaxed italic" data-testid="daily-quote">
              "{getDailyQuote()}"
            </p>
          </div>
        </motion.div>
      </div>

      {totalActivities + totalRestaurants > 0 && (
        <div className="pb-6">
          <TripProgressBar
            completedActivities={completedActivities}
            totalActivities={totalActivities}
            completedRestaurants={completedRestaurants}
            totalRestaurants={totalRestaurants}
          />
        </div>
      )}

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="stats-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1923] via-[#162233] to-[#0f1923]" />
        <motion.div className="relative max-w-6xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-16">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              رحلة <span className="text-[#2dd4bf]">{days?.length || 12}</span> يوم عبر جنوب أفريقيا
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/70 text-lg max-w-2xl mx-auto">
              من قمم جبل الطاولة إلى شواطئ المحيط الهندي، رحلة تجمع بين المغامرة والطبيعة والاسترخاء
            </motion.p>
          </div>
          <motion.div variants={staggerChildren} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5">
            {[
              { icon: Calendar, label: "يوم", value: days?.length || 0, color: "#14b8a6" },
              { icon: HotelIcon, label: "فنادق", value: hotels?.length || 0, color: "#f59e0b" },
              { icon: Compass, label: "فعالية", value: totalActivities, color: "#3b82f6" },
              { icon: Utensils, label: "مطعم", value: totalRestaurants, color: "#ec4899" },
              { icon: CheckCircle2, label: "فعالية مكتملة", value: completedActivities, color: "#22c55e" },
              { icon: Trophy, label: "مطعم زرته", value: completedRestaurants, color: "#f97316" },
            ].map((stat) => (
              <motion.div key={stat.label} variants={childVariants}>
                <div
                  className="backdrop-blur-sm rounded-2xl p-5 md:p-6 text-center border border-white/[0.12] hover:border-white/[0.25] transition-all duration-300"
                  style={{ background: `linear-gradient(135deg, ${stat.color}18, ${stat.color}08)`, boxShadow: `0 4px 30px ${stat.color}12` }}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: stat.color + "30" }}>
                    <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                  <AnimatedCounter target={stat.value} />
                  <div className="text-white/70 text-sm mt-1.5">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-20 md:py-28 px-4" data-testid="message-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1923] to-[#162233]" />
        <motion.div className="relative max-w-3xl mx-auto text-center" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <motion.div variants={childVariants} className="mb-8">
            <Heart className="w-10 h-10 text-rose-400 fill-rose-400 mx-auto" />
          </motion.div>
          <motion.p variants={childVariants} className="text-2xl md:text-3xl leading-relaxed text-white/95 font-medium mb-4">
            زوجتي العزيزة إسراء
          </motion.p>
          <motion.div variants={childVariants} className="relative">
            <div className="absolute inset-0 bg-gradient-to-l from-[#14b8a6]/10 to-[#8b5cf6]/10 rounded-3xl" />
            <div className="relative p-8 md:p-12">
              <p className="text-lg md:text-xl leading-[2.2] text-white/80 font-light">
                كل يوم يمضي يزيدني يقينًا بأنك أعظم اختياراتي
                <br />
                وبداخلي أعماق سكنت وتغلغلت قلبي حبًا وعشقًا
                <br />
                حينما أعود بذاكرتي إلى اللحظات التي عشناها، أبتسم وأطمئن
              </p>
            </div>
          </motion.div>
          <motion.div variants={childVariants} className="mt-6">
            <p className="text-[#2dd4bf] font-bold text-lg">زوجك وشريكك المحب</p>
            <p className="text-white/50 text-sm mt-1">سليمان</p>
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="map-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#162233] to-[#0f1923]" />
        <motion.div className="relative max-w-7xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-12">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Globe className="w-8 h-8 inline ml-3 text-[#2dd4bf]" />
              خريطة الرحلة الكاملة
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/70 text-lg">
              كيب تاون ← موسيل باي ← جاردن روت ← كيب تاون
            </motion.p>
            <motion.div variants={childVariants} className="flex justify-center gap-6 mt-6 flex-wrap">
              {stations.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.accentColor }} />
                  <span className="text-white/70 text-sm">{s.themeAr}</span>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-white/70 text-sm">مكتمل</span>
              </div>
            </motion.div>
          </div>
          <motion.div variants={childVariants} className="rounded-2xl overflow-hidden border border-white/[0.12] shadow-2xl shadow-black/40">
            {allActivities && allActivities.length > 0 && <FullTripMap activities={allActivities} />}
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="stations-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1923] to-[#162233]" />
        <motion.div className="relative max-w-7xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-16">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Navigation className="w-8 h-8 inline ml-3 text-[#2dd4bf]" />
              محطات الرحلة
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/70 text-lg">4 محطات، كل واحدة بروح مختلفة</motion.p>
          </div>
          <div className="space-y-8 md:space-y-12">
            {stations.map((station, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -60 : 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                data-testid={`station-${idx + 1}-section`}
              >
                <div
                  className={`bg-gradient-to-l ${station.gradient} rounded-3xl overflow-hidden`}
                  style={{ boxShadow: `0 8px 40px ${station.accentColor}25` }}
                >
                  <div className="p-6 md:p-10">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="bg-white/20 rounded-xl p-2.5">
                            <station.themeIcon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <span className="text-white/70 text-xs tracking-widest uppercase">{station.theme}</span>
                            <h3 className="text-2xl md:text-3xl font-bold text-white">{station.hotel?.cityAr || station.themeAr}</h3>
                          </div>
                        </div>
                        <p className="text-white/70 text-sm mt-1 mb-2">{station.description}</p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="bg-white/15 rounded-lg px-3 py-1 text-white/95 text-xs flex items-center gap-1.5">
                            <Calendar className="w-3 h-3" />
                            يوم {station.dayNumbers.join("، ")}
                          </span>
                          <span className="bg-white/15 rounded-lg px-3 py-1 text-white/95 text-xs flex items-center gap-1.5">
                            <Bed className="w-3 h-3" />
                            {station.stationDays.length} {station.stationDays.length === 1 ? "ليلة" : "ليالي"}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
                          <span className="text-white/95 text-sm font-medium">{station.hotel?.nameAr}</span>
                          <HotelIcon className="w-4 h-4 text-white/80" />
                        </div>
                        <div className="flex items-center gap-3 text-white/80 text-xs">
                          <span className="flex items-center gap-1">
                            <Compass className="w-3 h-3" />
                            <span className={station.completedActivities === station.activities.length && station.activities.length > 0 ? "text-green-200 font-medium" : ""}>{station.completedActivities}/{station.activities.length}</span> فعالية
                          </span>
                          <span className="text-white/40">|</span>
                          <span className="flex items-center gap-1">
                            <Utensils className="w-3 h-3" />
                            <span className={station.completedRestaurants === station.restaurants.length && station.restaurants.length > 0 ? "text-green-200 font-medium" : ""}>{station.completedRestaurants}/{station.restaurants.length}</span> مطعم
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5">
                        <h4 className="text-white font-bold text-base mb-3 flex items-center gap-2">
                          <Compass className="w-4 h-4 text-white/90" />
                          الفعاليات
                          <span className="text-white/60 text-xs font-normal mr-auto">
                            {station.completedActivities}/{station.activities.length}
                          </span>
                        </h4>
                        <div className="space-y-0.5">
                          {station.activities.map((a) => (
                            <InteractiveActivity key={a.id} activity={a} accentColor={station.accentColor} />
                          ))}
                          {station.activities.length === 0 && (
                            <p className="text-white/45 text-sm py-3 text-center">لا توجد فعاليات</p>
                          )}
                        </div>
                      </div>
                      <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5">
                        <h4 className="text-white font-bold text-base mb-3 flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-white/90" />
                          المطاعم
                          <span className="text-white/60 text-xs font-normal mr-auto">
                            {station.completedRestaurants}/{station.restaurants.length}
                          </span>
                        </h4>
                        <div className="space-y-0.5">
                          {station.restaurants.map((r) => (
                            <InteractiveRestaurant key={r.id} restaurant={r} accentColor={station.accentColor} />
                          ))}
                          {station.restaurants.length === 0 && (
                            <p className="text-white/45 text-sm py-3 text-center">لا توجد مطاعم</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="schedule-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#162233] to-[#0f1923]" />
        <motion.div className="relative max-w-5xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-14">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Calendar className="w-8 h-8 inline ml-3 text-[#2dd4bf]" />
              الجدول اليومي
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/70 text-lg">
              {days?.length || 12} يوم من المغامرات والذكريات — اضغط + لعرض التفاصيل
            </motion.p>
          </div>

          <motion.div variants={staggerChildren} className="space-y-6">
            {stations.map((station, sIdx) => (
              <motion.div key={sIdx} variants={childVariants}>
                <div className="flex items-center gap-3 mb-3 px-1">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: station.accentColor + "40" }}>
                    <station.themeIcon className="w-4.5 h-4.5" style={{ color: station.accentColor }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white/95 font-bold text-base">{station.hotel?.nameAr || station.themeAr}</h3>
                    <p className="text-white/60 text-xs">{station.theme} — {station.hotel?.cityAr}</p>
                  </div>
                  <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${station.accentColor}50)` }} />
                </div>
                <div className="space-y-2">
                  {station.stationDays.map((day) => {
                    const dayActivities = allActivities?.filter(a => a.dayId === day.id) || [];
                    const dayRestaurants = allRestaurants?.filter(r => r.dayId === day.id) || [];
                    return (
                      <ExpandableDay
                        key={day.id}
                        day={day}
                        hotel={station.hotel}
                        activities={dayActivities}
                        restaurants={dayRestaurants}
                        accentColor={station.accentColor}
                      />
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-20 md:py-28 px-4" data-testid="flights-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1923] to-[#162233]" />
        <motion.div className="relative max-w-4xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-12">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Plane className="w-8 h-8 inline ml-3 text-[#2dd4bf]" />
              الطيران
            </motion.h2>
          </div>
          <motion.div variants={staggerChildren} className="grid md:grid-cols-2 gap-6">
            {[
              { leg: "الذهاب", route: "الرياض ← الدوحة ← كيب تاون", date: "20 أبريل 2026", gradient: "from-[#14b8a6] to-[#0d9488]", rotate: "" },
              { leg: "العودة", route: "كيب تاون ← الدوحة ← الرياض", date: "2 مايو 2026", gradient: "from-[#8b5cf6] to-[#7c3aed]", rotate: "rotate-180" },
            ].map((flight, i) => (
              <motion.div key={i} variants={childVariants}>
                <div className={`bg-gradient-to-bl ${flight.gradient} rounded-2xl p-6 md:p-8 text-center border border-white/[0.12]`} style={{ boxShadow: i === 0 ? "0 8px 30px rgba(20,184,166,0.2)" : "0 8px 30px rgba(139,92,246,0.2)" }}>
                  <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-4">
                    <Plane className={`w-7 h-7 text-white ${flight.rotate}`} />
                  </div>
                  <div className="text-white/70 text-sm mb-2 tracking-wider uppercase">{flight.leg}</div>
                  <div className="text-xl md:text-2xl font-bold text-white mb-4">{flight.route}</div>
                  <div className="bg-white/15 rounded-xl px-4 py-2 inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-white/80" />
                    <span className="text-white/95 text-sm">{flight.date}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          <motion.div variants={childVariants} className="text-center mt-8">
            <Link href="/flights">
              <Button variant="outline" className="border-white/25 text-white/80 hover:text-white hover:bg-white/[0.12] rounded-full px-8" data-testid="link-flights-detail">
                تفاصيل الرحلات الكاملة
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-24 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-[#162233] to-[#0a1219]" />
        <motion.div className="relative max-w-4xl mx-auto text-center" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <motion.img src={logoImg} alt="سليمان وإسراء" className="w-24 md:w-32 mx-auto mb-6 invert opacity-50" variants={childVariants} data-testid="footer-logo" />

          <motion.div variants={childVariants} className="mb-6">
            <CountdownTimer />
          </motion.div>

          <motion.p variants={childVariants} className="text-white/60 text-base mb-8 italic">
            "الحياة معك هي التي أريدها"
          </motion.p>

          <motion.div variants={staggerChildren} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { href: "/day/1", icon: Calendar, label: "دليل الأيام", desc: "جدول يومي تفاعلي", color: "#14b8a6" },
              { href: "/love-messages", icon: Heart, label: "رسائل حب", desc: "رسائل من القلب", color: "#f43f5e" },
              { href: "/flights", icon: Plane, label: "الطيران", desc: "تفاصيل الرحلات", color: "#8b5cf6" },
              { href: "/bookings", icon: MapPin, label: "الحجوزات", desc: "متابعة الحجوزات", color: "#f59e0b" },
            ].map((link) => (
              <motion.div key={link.href} variants={childVariants}>
                <Link href={link.href}>
                  <div
                    className="hover:bg-white/[0.10] rounded-2xl p-5 cursor-pointer border border-white/[0.10] hover:border-white/[0.20] transition-all duration-300 group"
                    style={{ background: `linear-gradient(135deg, ${link.color}12, transparent)` }}
                    data-testid={`link-${link.label}`}
                  >
                    <link.icon className="w-6 h-6 mx-auto mb-2 group-hover:scale-110 transition-transform" style={{ color: link.color }} />
                    <h3 className="font-bold text-white/95 text-sm mb-0.5">{link.label}</h3>
                    <p className="text-white/55 text-xs">{link.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={childVariants} className="border-t border-white/[0.10] pt-6">
            <p className="text-white/40 text-sm">
              رحلة العمر — شهر عسل سليمان وإسراء 2026
            </p>
          </motion.div>
        </motion.div>
      </section>

    </div>
  );
}
