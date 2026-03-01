import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Calendar, MapPin, Plane, Heart, ChevronDown,
  Compass, Mountain, TreePine, Sparkles, Waves,
  Hotel as HotelIcon, Utensils, ExternalLink, Bed,
  Navigation, Globe, Link2,
  CircleDot, CheckCircle2, Plus, Minus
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
          <div className="bg-white/15 backdrop-blur-md rounded-2xl px-4 py-3 md:px-6 md:py-4 min-w-[65px] md:min-w-[90px] border border-white/20 shadow-lg">
            <span className="text-3xl md:text-5xl font-bold text-white tabular-nums">{String(unit.value).padStart(2, "0")}</span>
          </div>
          <span className="text-xs md:text-sm text-white/70 mt-2 block font-medium">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

function AnimatedCounter({ target, suffix = "" }: { target: number | string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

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
      const map = leaflet.map(mapRef.current, { center: [-33.9, 22.5], zoom: 8, scrollWheelZoom: false, zoomControl: false });
      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);
      leaflet.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { attribution: '&copy; OSM &copy; CARTO' }).addTo(map);

      const dayToColor: Record<number, string> = {};
      const palette = ["#0d8a94", "#2d8f4e", "#c8923a", "#6b4fbf"];
      const dayIds = [...new Set(activitiesWithCoords.map(a => a.dayId))].sort((a, b) => a - b);
      dayIds.forEach((did, i) => { dayToColor[did] = palette[Math.min(Math.floor(i / 3), palette.length - 1)]; });

      activitiesWithCoords.forEach((activity) => {
        const color = dayToColor[activity.dayId] || "#0d8a94";
        const completed = activity.completed;
        const icon = leaflet.divIcon({
          className: "map-pin-hover",
          html: `<div style="background:${completed ? '#22c55e' : color};width:14px;height:14px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);${completed ? 'box-shadow:0 0 12px rgba(34,197,94,0.5);' : ''}"></div>`,
          iconSize: [14, 14], iconAnchor: [7, 7], popupAnchor: [0, -10],
        });
        const popupEl = document.createElement("div");
        popupEl.style.cssText = "text-align:center;direction:rtl;font-family:Tajawal,sans-serif;padding:4px 0;";
        const strong = document.createElement("strong");
        strong.style.cssText = "font-size:14px;color:#1a3a4a;";
        strong.textContent = activity.nameAr;
        popupEl.appendChild(strong);
        if (activity.time) {
          popupEl.appendChild(document.createElement("br"));
          const ts = document.createElement("span");
          ts.style.cssText = "color:#888;font-size:12px;";
          ts.textContent = activity.time;
          popupEl.appendChild(ts);
        }
        leaflet.marker([activity.latitude!, activity.longitude!], { icon }).addTo(map).bindPopup(popupEl);
      });
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [50, 50] });
      leaflet.polyline([[-33.9058, 18.4173], [-33.9578, 22.1295], [-33.9872, 22.5795], [-33.9058, 18.4173]], { color: "#0d8a94", weight: 2, opacity: 0.4, dashArray: "8, 8" }).addTo(map);
      mapInstanceRef.current = map;
    };
    initMap();
    return () => { cancelled = true; if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; } };
  }, [activitiesWithCoords.length, activitiesWithCoords.map(a => `${a.id}-${a.completed}`).join(",")]);

  if (activities.length > 0 && activitiesWithCoords.length === 0) {
    return (
      <div className="w-full flex items-center justify-center bg-white/5 rounded-2xl" style={{ minHeight: "500px" }}>
        <div className="text-center">
          <MapPin className="w-10 h-10 text-white/20 mx-auto mb-3" />
          <p className="text-white/30 text-sm">لا توجد إحداثيات للفعاليات حالياً</p>
        </div>
      </div>
    );
  }
  if (activitiesWithCoords.length === 0) {
    return (
      <div className="w-full flex items-center justify-center bg-white/5 rounded-2xl" style={{ minHeight: "500px" }}>
        <div className="text-center">
          <MapPin className="w-10 h-10 text-white/20 mx-auto mb-3 animate-pulse" />
          <p className="text-white/30 text-sm">جاري تحميل الخريطة...</p>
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
}

const stationConfigs: StationConfig[] = [
  { hotelId: 1, dayNumbers: [1, 2, 3, 4], theme: "ADVENTURE", themeAr: "المغامرة", themeIcon: Mountain, gradient: "from-[#0d8a94] to-[#065a63]", accentColor: "#0d8a94", glowColor: "rgba(13,138,148,0.15)" },
  { hotelId: 2, dayNumbers: [5], theme: "NATURE", themeAr: "الطبيعة", themeIcon: TreePine, gradient: "from-[#2d8f4e] to-[#1a6b35]", accentColor: "#2d8f4e", glowColor: "rgba(45,143,78,0.15)" },
  { hotelId: 3, dayNumbers: [6, 7, 8, 9], theme: "CHILLING", themeAr: "الاسترخاء", themeIcon: Waves, gradient: "from-[#c8923a] to-[#96691e]", accentColor: "#c8923a", glowColor: "rgba(200,146,58,0.15)" },
  { hotelId: 4, dayNumbers: [10, 11, 12], theme: "EXPLORING", themeAr: "الاستكشاف", themeIcon: Sparkles, gradient: "from-[#6b4fbf] to-[#4a2f9f]", accentColor: "#6b4fbf", glowColor: "rgba(107,79,191,0.15)" },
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
      className={`flex items-center gap-2 py-2 px-3 rounded-lg transition-all duration-200 group ${
        activity.completed
          ? "bg-green-500/10 hover:bg-green-500/15"
          : "hover:bg-white/8"
      } ${toggleMutation.isPending ? "opacity-50" : ""}`}
      data-testid={`activity-item-${activity.id}`}
    >
      <button
        onClick={() => toggleMutation.mutate()}
        disabled={toggleMutation.isPending}
        className="shrink-0 p-0.5"
        data-testid={`activity-toggle-${activity.id}`}
      >
        {activity.completed ? (
          <CheckCircle2 className="w-4 h-4 text-green-400" />
        ) : (
          <CircleDot className="w-4 h-4 opacity-30 group-hover:opacity-60" style={{ color: accentColor }} />
        )}
      </button>
      <div className="flex-1 min-w-0 text-right">
        <span className={`text-sm block ${activity.completed ? "text-green-300 line-through opacity-70" : "text-white/70 group-hover:text-white/90"}`}>
          {activity.nameAr}
        </span>
        {activity.notes && !noteUrls.length && (
          <span className="text-[10px] text-white/25 block truncate">{activity.notes}</span>
        )}
      </div>
      {activity.time && (
        <span className="text-[10px] text-white/25 shrink-0">{activity.time}</span>
      )}
      {noteUrls.length > 0 && (
        <a
          href={noteUrls[0]}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-blue-400/60 hover:text-blue-400 transition-colors"
          data-testid={`activity-note-link-${activity.id}`}
        >
          <Link2 className="w-3.5 h-3.5" />
        </a>
      )}
      {activity.mapUrl && (
        <a
          href={activity.mapUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-white/25 hover:text-white/60 transition-colors"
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
      className={`flex items-center gap-2 py-2 px-3 rounded-lg transition-all duration-200 group ${
        restaurant.completed
          ? "bg-green-500/10 hover:bg-green-500/15"
          : "hover:bg-white/8"
      } ${toggleMutation.isPending ? "opacity-50" : ""}`}
      data-testid={`restaurant-item-${restaurant.id}`}
    >
      <button
        onClick={() => toggleMutation.mutate()}
        disabled={toggleMutation.isPending}
        className="shrink-0 p-0.5"
        data-testid={`restaurant-toggle-${restaurant.id}`}
      >
        {restaurant.completed ? (
          <CheckCircle2 className="w-4 h-4 text-green-400" />
        ) : (
          <Utensils className="w-3.5 h-3.5 text-amber-400/40 group-hover:text-amber-400/70" />
        )}
      </button>
      <span className={`text-sm flex-1 text-right ${restaurant.completed ? "text-green-300 line-through opacity-70" : "text-white/60 group-hover:text-white/80"}`}>
        {restaurant.nameAr}
      </span>
      {restaurant.typeAr && (
        <span className="text-[10px] text-white/20 shrink-0">{restaurant.typeAr}</span>
      )}
      {restaurant.mapUrl && (
        <a
          href={restaurant.mapUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-white/25 hover:text-white/60 transition-colors"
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

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-200"
      style={{ borderRight: `3px solid ${accentColor}30`, background: expanded ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)" }}
      data-testid={`day-expand-${day.dayNumber}`}
    >
      <div className="flex items-center gap-3 p-3 md:p-4 cursor-pointer hover:bg-white/3 transition-colors" onClick={() => setExpanded(!expanded)}>
        <div className="rounded-xl w-12 h-12 flex flex-col items-center justify-center shrink-0" style={{ backgroundColor: accentColor + "20" }}>
          <span className="text-lg font-bold text-white">{day.dayNumber}</span>
          <span className="text-[9px] text-white/40">يوم</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white font-medium text-sm">{day.cityAr}</span>
            <span className="text-white/15 text-xs">|</span>
            <span className="text-white/35 text-xs">{day.dateStr}</span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            {activities.length > 0 && (
              <span className="text-white/30 text-xs flex items-center gap-1">
                <Compass className="w-3 h-3" />
                {completedAct}/{activities.length}
              </span>
            )}
            {restaurants.length > 0 && (
              <span className="text-white/30 text-xs flex items-center gap-1">
                <Utensils className="w-3 h-3" />
                {completedRest}/{restaurants.length}
              </span>
            )}
            {hotel && (
              <span className="text-white/25 text-xs flex items-center gap-1">
                <Bed className="w-3 h-3" />
                {hotel.nameAr}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href={`/dashboard/${day.dayNumber}`}>
            <Button size="sm" variant="ghost" className="text-white/25 hover:text-white/60 h-8 px-2 text-xs" data-testid={`day-link-${day.dayNumber}`} onClick={(e: React.MouseEvent) => e.stopPropagation()}>
              تعديل
            </Button>
          </Link>
          <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} className="text-white/25 hover:text-white/60 transition-colors">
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
          className="border-t border-white/5 p-4"
        >
          {hotel && (
            <div className="flex items-center gap-3 p-3 rounded-lg mb-4" style={{ backgroundColor: accentColor + "10" }}>
              <Bed className="w-5 h-5 shrink-0" style={{ color: accentColor }} />
              <div className="flex-1">
                <p className="text-white/80 text-sm font-medium">{hotel.nameAr}</p>
                <p className="text-white/35 text-xs">{hotel.cityAr}</p>
              </div>
              {hotel.mapUrl && (
                <a href={hotel.mapUrl} target="_blank" rel="noreferrer" className="text-white/25 hover:text-white/60 p-1 rounded-md hover:bg-white/8">
                  <Navigation className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
          {activities.length > 0 && (
            <div className="mb-3">
              <p className="text-white/35 text-xs font-medium mb-2 flex items-center gap-1.5">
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
              <p className="text-white/35 text-xs font-medium mb-2 flex items-center gap-1.5">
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
            <p className="text-white/15 text-sm text-center py-4">لا توجد فعاليات أو مطاعم بعد</p>
          )}
        </motion.div>
      )}
    </div>
  );
}

function SectionDivider() {
  return (
    <div className="flex items-center justify-center py-2">
      <div className="h-px w-24 bg-gradient-to-l from-transparent via-white/8 to-transparent" />
      <div className="w-1.5 h-1.5 rounded-full bg-white/10 mx-4" />
      <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/8 to-transparent" />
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
    <div className="bg-[#0a141c] overflow-x-hidden" dir="rtl">

      <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ position: "relative" }} data-testid="hero-section">
        <motion.div className="absolute inset-0" style={{ scale: heroScale }}>
          <img src={bgImg} alt="Background" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-[#0a141c]" />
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
            <span className="text-white/50 text-sm md:text-base tracking-[0.3em] uppercase">20 أبريل — 2 مايو 2026</span>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
            className="text-lg md:text-2xl text-[#5ec6d4] mb-3 mt-4 font-light">
            سفرة الأحلام وجمال الأرواح
          </motion.h2>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-10 leading-tight">
            شهر عسل في
            <br />
            <span className="bg-gradient-to-l from-[#5ec6d4] to-[#0d8a94] bg-clip-text text-transparent">جنوب أفريقيا</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
            <CountdownTimer />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }} className="mt-10 flex gap-4 justify-center flex-wrap">
            <Link href="/dashboard">
              <Button size="lg" className="bg-[#0d8a94] hover:bg-[#0b7a84] text-white text-lg px-10 py-7 rounded-full shadow-lg shadow-[#0d8a94]/30" data-testid="button-dashboard">
                <Calendar className="w-5 h-5 ml-2" />
                لوحة التخطيط
              </Button>
            </Link>
            <Link href="/love-messages">
              <Button size="lg" variant="outline" className="text-white border-white/20 text-lg px-10 py-7 rounded-full bg-white/5 backdrop-blur-sm hover:bg-white/12" data-testid="button-love-messages">
                <Heart className="w-5 h-5 ml-2" />
                رسائل حب
              </Button>
            </Link>
          </motion.div>
        </motion.div>
        <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20" animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <ChevronDown className="w-8 h-8 text-white/30" />
        </motion.div>
      </div>

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="stats-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a141c] via-[#0e1c26] to-[#0a141c]" />
        <motion.div className="relative max-w-6xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-16">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              رحلة <span className="text-[#5ec6d4]">{days?.length || 12}</span> يوم عبر جنوب أفريقيا
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/35 text-lg max-w-2xl mx-auto">
              من قمم جبل الطاولة إلى شواطئ المحيط الهندي، رحلة تجمع بين المغامرة والطبيعة والاسترخاء
            </motion.p>
          </div>
          <motion.div variants={staggerChildren} className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
            {[
              { icon: Calendar, label: "يوم", value: days?.length || 0, color: "#0d8a94" },
              { icon: HotelIcon, label: "فنادق", value: hotels?.length || 0, color: "#c8923a" },
              { icon: Compass, label: "فعالية", value: totalActivities, color: "#e85d75" },
              { icon: Utensils, label: "مطعم", value: totalRestaurants, color: "#2d8f4e" },
              { icon: CheckCircle2, label: "مكتمل", value: completedActivities + completedRestaurants, color: "#22c55e" },
            ].map((stat) => (
              <motion.div key={stat.label} variants={childVariants}>
                <div
                  className="backdrop-blur-sm rounded-2xl p-5 md:p-7 text-center border border-white/5 hover:border-white/12 transition-all duration-300"
                  style={{ background: `linear-gradient(135deg, ${stat.color}08, ${stat.color}04)`, boxShadow: `0 4px 30px ${stat.color}08` }}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: stat.color + "18" }}>
                    <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                  <AnimatedCounter target={stat.value} />
                  <div className="text-white/35 text-sm mt-1.5">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-20 md:py-28 px-4" data-testid="message-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a141c] to-[#0d1a24]" />
        <motion.div className="relative max-w-3xl mx-auto text-center" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <motion.div variants={childVariants} className="mb-8">
            <Heart className="w-10 h-10 text-rose-400 fill-rose-400 mx-auto" />
          </motion.div>
          <motion.p variants={childVariants} className="text-2xl md:text-3xl leading-relaxed text-white/90 font-medium mb-4">
            زوجتي العزيزة إسراء
          </motion.p>
          <motion.div variants={childVariants} className="relative">
            <div className="absolute inset-0 bg-gradient-to-l from-[#0d8a94]/8 to-[#6b4fbf]/8 rounded-3xl" />
            <div className="relative p-8 md:p-12">
              <p className="text-lg md:text-xl leading-[2.2] text-white/50 font-light">
                كل يوم يمضي يزيدني يقينًا بأنك أعظم اختياراتي
                <br />
                وبداخلي أعماق سكنت وتغلغلت قلبي حبًا وعشقًا
                <br />
                حينما أعود بذاكرتي إلى اللحظات التي عشناها، أبتسم وأطمئن
              </p>
            </div>
          </motion.div>
          <motion.div variants={childVariants} className="mt-6">
            <p className="text-[#5ec6d4] font-bold text-lg">زوجك وشريكك المحب</p>
            <p className="text-white/20 text-sm mt-1">سليمان</p>
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="map-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d1a24] to-[#0a141c]" />
        <motion.div className="relative max-w-7xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-12">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Globe className="w-8 h-8 inline ml-3 text-[#5ec6d4]" />
              خريطة الرحلة الكاملة
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/35 text-lg">
              كيب تاون ← موسيل باي ← جاردن روت ← كيب تاون
            </motion.p>
            <motion.div variants={childVariants} className="flex justify-center gap-6 mt-6 flex-wrap">
              {stations.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.accentColor }} />
                  <span className="text-white/40 text-sm">{s.themeAr} - {s.theme}</span>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-white/40 text-sm">مكتمل</span>
              </div>
            </motion.div>
          </div>
          <motion.div variants={childVariants} className="rounded-2xl overflow-hidden border border-white/6 shadow-2xl shadow-black/50">
            {allActivities && allActivities.length > 0 && <FullTripMap activities={allActivities} />}
          </motion.div>
        </motion.div>
      </section>

      <SectionDivider />

      <section className="relative py-24 md:py-32 px-4" data-testid="stations-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a141c] to-[#0e1c26]" />
        <motion.div className="relative max-w-7xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-16">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Navigation className="w-8 h-8 inline ml-3 text-[#5ec6d4]" />
              محطات الرحلة
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/35 text-lg">4 محطات، كل واحدة بروح مختلفة</motion.p>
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
                  style={{ boxShadow: `0 8px 40px ${station.accentColor}20` }}
                >
                  <div className="p-6 md:p-10">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="bg-white/15 rounded-xl p-2.5">
                            <station.themeIcon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <span className="text-white/40 text-xs tracking-widest uppercase">{station.theme}</span>
                            <h3 className="text-2xl md:text-3xl font-bold text-white">{station.hotel?.cityAr || station.themeAr}</h3>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="bg-white/10 rounded-lg px-3 py-1 text-white/70 text-xs flex items-center gap-1.5">
                            <Calendar className="w-3 h-3" />
                            يوم {station.dayNumbers.join("، ")}
                          </span>
                          <span className="bg-white/10 rounded-lg px-3 py-1 text-white/70 text-xs flex items-center gap-1.5">
                            <Bed className="w-3 h-3" />
                            {station.stationDays.length} {station.stationDays.length === 1 ? "ليلة" : "ليالي"}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="bg-white/12 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
                          <span className="text-white/85 text-sm font-medium">{station.hotel?.nameAr}</span>
                          <HotelIcon className="w-4 h-4 text-white/50" />
                        </div>
                        <div className="flex items-center gap-2 text-white/40 text-xs">
                          <span>{station.completedActivities}/{station.activities.length} فعالية</span>
                          <span className="text-white/15">|</span>
                          <span>{station.completedRestaurants}/{station.restaurants.length} مطعم</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-white/8 backdrop-blur-sm rounded-2xl p-5">
                        <h4 className="text-white font-bold text-base mb-3 flex items-center gap-2">
                          <Compass className="w-4 h-4 text-white/60" />
                          الفعاليات
                          <span className="text-white/30 text-xs font-normal mr-auto">
                            {station.completedActivities}/{station.activities.length}
                          </span>
                        </h4>
                        <div className="space-y-0.5">
                          {station.activities.map((a) => (
                            <InteractiveActivity key={a.id} activity={a} accentColor={station.accentColor} />
                          ))}
                          {station.activities.length === 0 && (
                            <p className="text-white/15 text-sm py-3 text-center">لا توجد فعاليات</p>
                          )}
                        </div>
                      </div>
                      <div className="bg-white/8 backdrop-blur-sm rounded-2xl p-5">
                        <h4 className="text-white font-bold text-base mb-3 flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-white/60" />
                          المطاعم
                          <span className="text-white/30 text-xs font-normal mr-auto">
                            {station.completedRestaurants}/{station.restaurants.length}
                          </span>
                        </h4>
                        <div className="space-y-0.5">
                          {station.restaurants.map((r) => (
                            <InteractiveRestaurant key={r.id} restaurant={r} accentColor={station.accentColor} />
                          ))}
                          {station.restaurants.length === 0 && (
                            <p className="text-white/15 text-sm py-3 text-center">لا توجد مطاعم</p>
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e1c26] to-[#0a141c]" />
        <motion.div className="relative max-w-5xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-14">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Calendar className="w-8 h-8 inline ml-3 text-[#5ec6d4]" />
              الجدول اليومي
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/35 text-lg">
              {days?.length || 12} يوم من المغامرات والذكريات — اضغط + لعرض التفاصيل
            </motion.p>
          </div>

          <motion.div variants={staggerChildren} className="space-y-6">
            {stations.map((station, sIdx) => (
              <motion.div key={sIdx} variants={childVariants}>
                <div className="flex items-center gap-3 mb-3 px-1">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: station.accentColor + "25" }}>
                    <station.themeIcon className="w-4 h-4" style={{ color: station.accentColor }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white/80 font-bold text-sm">{station.hotel?.nameAr || station.themeAr}</h3>
                    <p className="text-white/25 text-xs">{station.theme} — {station.hotel?.cityAr}</p>
                  </div>
                  <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${station.accentColor}20)` }} />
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a141c] to-[#0e1c26]" />
        <motion.div className="relative max-w-4xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <div className="text-center mb-12">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Plane className="w-8 h-8 inline ml-3 text-[#5ec6d4]" />
              الطيران
            </motion.h2>
          </div>
          <motion.div variants={staggerChildren} className="grid md:grid-cols-2 gap-6">
            {[
              { leg: "الذهاب", route: "الرياض ← الدوحة ← كيب تاون", date: "20 أبريل 2026", gradient: "from-[#0d8a94] to-[#065a63]", rotate: "" },
              { leg: "العودة", route: "كيب تاون ← الدوحة ← الرياض", date: "2 مايو 2026", gradient: "from-[#6b4fbf] to-[#4a2f9f]", rotate: "rotate-180" },
            ].map((flight, i) => (
              <motion.div key={i} variants={childVariants}>
                <div className={`bg-gradient-to-bl ${flight.gradient} rounded-2xl p-6 md:p-8 text-center border border-white/6`} style={{ boxShadow: i === 0 ? "0 8px 30px rgba(13,138,148,0.15)" : "0 8px 30px rgba(107,79,191,0.15)" }}>
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-4">
                    <Plane className={`w-7 h-7 text-white ${flight.rotate}`} />
                  </div>
                  <div className="text-white/40 text-sm mb-2 tracking-wider uppercase">{flight.leg}</div>
                  <div className="text-xl md:text-2xl font-bold text-white mb-4">{flight.route}</div>
                  <div className="bg-white/10 rounded-xl px-4 py-2 inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-white/50" />
                    <span className="text-white/70 text-sm">{flight.date}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          <motion.div variants={childVariants} className="text-center mt-8">
            <Link href="/flights">
              <Button variant="outline" className="border-white/12 text-white/50 hover:text-white hover:bg-white/8 rounded-full px-8" data-testid="link-flights-detail">
                تفاصيل الرحلات الكاملة
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-24 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e1c26] to-[#060c12]" />
        <motion.div className="relative max-w-4xl mx-auto text-center" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={sectionVariants}>
          <motion.img src={logoImg} alt="سليمان وإسراء" className="w-24 md:w-32 mx-auto mb-8 invert opacity-25" variants={childVariants} data-testid="footer-logo" />
          <motion.div variants={staggerChildren} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {[
              { href: "/dashboard", icon: Calendar, label: "لوحة التخطيط", desc: "إدارة الأيام والفعاليات", color: "#0d8a94" },
              { href: "/love-messages", icon: Heart, label: "رسائل حب", desc: "رسائل من القلب", color: "#e85d75" },
              { href: "/flights", icon: Plane, label: "الطيران", desc: "تفاصيل الرحلات", color: "#6b4fbf" },
            ].map((link) => (
              <motion.div key={link.href} variants={childVariants}>
                <Link href={link.href}>
                  <div
                    className="hover:bg-white/6 rounded-2xl p-6 cursor-pointer border border-white/4 hover:border-white/10 transition-all duration-300"
                    style={{ background: `linear-gradient(135deg, ${link.color}06, transparent)` }}
                    data-testid={`link-${link.label}`}
                  >
                    <link.icon className="w-7 h-7 mx-auto mb-3" style={{ color: link.color }} />
                    <h3 className="font-bold text-white text-lg mb-1">{link.label}</h3>
                    <p className="text-white/30 text-sm">{link.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          <motion.p variants={childVariants} className="text-white/10 text-sm">
            رحلة العمر — شهر عسل سليمان وإسراء 2026
          </motion.p>
        </motion.div>
      </section>

    </div>
  );
}
