import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { Calendar, Hotel, MapPin, Compass, Plane, Heart, Sun, Cloud, ChevronDown, Star, Clock, Utensils, Mountain, TreePine, Eye, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Day, Hotel as HotelType, Activity } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";
import bgImg from "@assets/سفرة_الاحلام_وجمال_الارواح_(43_x_29.7_بوصة)_(49_x_29.7_بوصة)_1772359454508.png";
import { useEffect, useState, useRef } from "react";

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

function escapeHtml(str: string) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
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

      const map = leaflet.map(mapRef.current, {
        center: [-33.9, 22.5],
        zoom: 8,
        scrollWheelZoom: false,
        zoomControl: false,
      });

      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);

      leaflet.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
      }).addTo(map);

      const stationColors: Record<number, string> = {};
      const colorPalette = ["#2a7f8f", "#4a8f5f", "#c2884d", "#6b5acd"];
      activitiesWithCoords.forEach((a) => {
        if (!stationColors[a.dayId]) {
          const dayIndex = Object.keys(stationColors).length;
          stationColors[a.dayId] = colorPalette[Math.min(dayIndex, colorPalette.length - 1)];
        }
      });

      activitiesWithCoords.forEach((activity) => {
        const color = stationColors[activity.dayId] || "#2a7f8f";
        const icon = leaflet.divIcon({
          className: "custom-marker-home map-pin-hover",
          html: `<div style="background:${escapeHtml(color)};width:14px;height:14px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
          popupAnchor: [0, -10],
        });

        const popupContent = document.createElement("div");
        popupContent.style.cssText = "text-align:center;direction:rtl;font-family:Tajawal,sans-serif;padding:4px 0;";
        const strong = document.createElement("strong");
        strong.style.cssText = "font-size:14px;color:#1a3a4a;";
        strong.textContent = activity.nameAr;
        popupContent.appendChild(strong);
        if (activity.time) {
          popupContent.appendChild(document.createElement("br"));
          const timeSpan = document.createElement("span");
          timeSpan.style.cssText = "color:#888;font-size:12px;";
          timeSpan.textContent = activity.time;
          popupContent.appendChild(timeSpan);
        }

        const marker = leaflet.marker([activity.latitude!, activity.longitude!], { icon }).addTo(map);
        marker.bindPopup(popupContent);
      });

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }

      const routePoints: [number, number][] = [
        [-33.9058, 18.4173],
        [-33.9578, 22.1295],
        [-33.9872, 22.5795],
        [-33.9058, 18.4173],
      ];
      leaflet.polyline(routePoints, {
        color: "#2a7f8f",
        weight: 2,
        opacity: 0.4,
        dashArray: "8, 8",
      }).addTo(map);

      mapInstanceRef.current = map;
    };

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [activitiesWithCoords.length]);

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

  return (
    <div ref={mapRef} className="w-full h-full rounded-2xl" style={{ minHeight: "500px" }} />
  );
}

const stationData = [
  {
    title: "كيب تاون",
    titleEn: "Cape Town",
    subtitle: "21 - 25 أبريل",
    nights: "4 ليالي",
    hotel: "Lion's Eye - كامبس باي",
    theme: "المغامرة",
    themeEn: "ADVENTURE",
    themeIcon: Mountain,
    gradient: "from-[#2a7f8f] to-[#1a5f6f]",
    accentColor: "#2a7f8f",
    dayRange: "1 - 4",
    activities: ["جولة الهليكوبتر", "جبل الطاولة", "شاطئ البطاريق", "رأس الرجاء الصالح", "الزحليقة الصيفية", "الدبابات الرملية", "شاطئ Camps Bay", "جلسة تصوير", "جولة قارب", "حي بو-كاب"],
    restaurants: ["Gold Restaurant", "Ocean Basket", "Jerry's Burger Bar", "Col'Cacchio", "Coco Safar"],
    highlights: ["هليكوبتر فوق المحيط", "التلفريك لجبل الطاولة", "البطاريق الأفريقية"],
  },
  {
    title: "موسيل باي",
    titleEn: "Mossel Bay",
    subtitle: "25 - 26 أبريل",
    nights: "1 ليلة",
    hotel: "Garden Route Game Lodge",
    theme: "الطبيعة",
    themeEn: "NATURE",
    themeIcon: TreePine,
    gradient: "from-[#4a8f5f] to-[#2a6f3f]",
    accentColor: "#4a8f5f",
    dayRange: "5",
    activities: ["رحلة سفاري", "جولة في الطبيعة"],
    restaurants: ["مطعم اللودج"],
    highlights: ["سفاري مع الحيوانات البرية", "الطبيعة الأفريقية"],
  },
  {
    title: "جاردن روت",
    titleEn: "Garden Route",
    subtitle: "26 - 30 أبريل",
    nights: "4 ليالي",
    hotel: "Views Boutique Hotel & Spa",
    theme: "الاسترخاء",
    themeEn: "CHILLING",
    themeIcon: Eye,
    gradient: "from-[#c2884d] to-[#a06830]",
    accentColor: "#c2884d",
    dayRange: "6 - 9",
    activities: ["كهوف كانجو", "حديقة القرود", "حديقة الطيور", "جولة كنيسنا", "تسيتسيكاما", "حديقة الفيلة", "القفز المظلي", "زيبلاين", "التجديف", "أجمل طريق"],
    restaurants: ["Pomodoro", "Salinas Beach", "Enrico", "Peppermill", "Zinzi", "Ilali"],
    highlights: ["القفز المظلي Sky Diving", "كهوف عمرها ملايين السنين", "أجمل طريق ساحلي في العالم"],
  },
  {
    title: "كيب تاون",
    titleEn: "Cape Town",
    subtitle: "30 أبريل - 2 مايو",
    nights: "3 ليالي",
    hotel: "Rockefeller - فورشور",
    theme: "الاستكشاف",
    themeEn: "EXPLORING",
    themeIcon: Sparkles,
    gradient: "from-[#6b5acd] to-[#4a3a9f]",
    accentColor: "#6b5acd",
    dayRange: "10 - 12",
    activities: ["Wine Tram", "التسوق Canal Walk", "Old Biscuit Mill", "Cableway Sunset", "Long Street", "Greenmarket Square", "Mojo Market", "Norval Foundation"],
    restaurants: ["Eastern Food Bazaar", "Nineteen 89", "Moro Gelato", "Trinity Coffee", "Pot Luck Club"],
    highlights: ["ترام النبيذ فرانشوك", "غروب من التلفريك", "أسواق الأنتيك"],
  },
];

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

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  const totalActivities = allActivities?.length || 35;

  return (
    <div className="bg-[#0f1f28] overflow-x-hidden" dir="rtl">

      <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ position: "relative" }} data-testid="hero-section">
        <motion.div className="absolute inset-0" style={{ scale: heroScale }}>
          <img src={bgImg} alt="Background" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-[#0f1f28]" />
        </motion.div>

        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.img
            src={logoImg}
            alt="سليمان وإسراء"
            className="w-36 md:w-52 mx-auto mb-8 invert drop-shadow-2xl"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 1, ease: "easeOut" }}
            data-testid="logo-image"
          />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <span className="text-white/50 text-sm md:text-base tracking-[0.3em] uppercase">20 أبريل — 2 مايو 2026</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="text-lg md:text-2xl text-[#7dd3e8] mb-3 mt-4 font-light"
          >
            سفرة الأحلام وجمال الأرواح
          </motion.h2>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-10 leading-tight"
          >
            شهر عسل في
            <br />
            <span className="bg-gradient-to-l from-[#7dd3e8] to-[#2a7f8f] bg-clip-text text-transparent">جنوب أفريقيا</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
            <CountdownTimer />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }} className="mt-10 flex gap-4 justify-center flex-wrap">
            <Link href="/dashboard">
              <Button size="lg" className="bg-[#2a7f8f] hover:bg-[#238595] text-white text-lg px-10 py-7 rounded-full shadow-lg shadow-[#2a7f8f]/30" data-testid="button-dashboard">
                <Calendar className="w-5 h-5 ml-2" />
                لوحة التخطيط
              </Button>
            </Link>
            <Link href="/love-messages">
              <Button size="lg" variant="outline" className="text-white border-white/30 text-lg px-10 py-7 rounded-full bg-white/5 backdrop-blur-sm hover:bg-white/15" data-testid="button-start-presentation">
                <Heart className="w-5 h-5 ml-2" />
                رسائل حب
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-8 h-8 text-white/40" />
        </motion.div>
      </div>

      <section className="relative py-24 md:py-32 px-4" data-testid="stats-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1f28] via-[#132a36] to-[#0f1f28]" />
        <motion.div
          className="relative max-w-6xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <div className="text-center mb-16">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              رحلة <span className="text-[#7dd3e8]">13</span> يوم عبر جنوب أفريقيا
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/50 text-lg max-w-2xl mx-auto">
              من قمم جبل الطاولة إلى شواطئ المحيط الهندي، رحلة تجمع بين المغامرة والطبيعة والاسترخاء
            </motion.p>
          </div>

          <motion.div variants={staggerChildren} className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Calendar, label: "يوم", value: days?.length || 12, color: "#2a7f8f" },
              { icon: Hotel, label: "فنادق", value: hotels?.length || 4, color: "#c2884d" },
              { icon: Compass, label: "فعالية", value: totalActivities, color: "#e85d75" },
              { icon: MapPin, label: "مدن", value: 3, color: "#6b5acd" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                variants={childVariants}
                className="relative group"
              >
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 md:p-8 text-center border border-white/10 hover:border-white/20 transition-all duration-300 hover:bg-white/8">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: stat.color + "20" }}>
                    <stat.icon className="w-7 h-7" style={{ color: stat.color }} />
                  </div>
                  <AnimatedCounter target={stat.value as number} />
                  <div className="text-white/50 text-sm mt-2 font-medium">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-20 md:py-28 px-4" data-testid="message-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1f28] to-[#152e3a]" />
        <motion.div
          className="relative max-w-3xl mx-auto text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <motion.div variants={childVariants} className="mb-8">
            <Heart className="w-10 h-10 text-rose-400 fill-rose-400 mx-auto" />
          </motion.div>
          <motion.p variants={childVariants} className="text-2xl md:text-3xl leading-relaxed text-white/90 font-medium mb-4">
            زوجتي العزيزة إسراء
          </motion.p>
          <motion.div variants={childVariants} className="relative">
            <div className="absolute inset-0 bg-gradient-to-l from-[#2a7f8f]/10 to-[#6b5acd]/10 rounded-3xl" />
            <div className="relative p-8 md:p-12">
              <p className="text-lg md:text-xl leading-[2.2] text-white/60 font-light">
                كل يوم يمضي يزيدني يقينًا بأنك أعظم اختياراتي
                <br />
                وبداخلي أعماق سكنت وتغلغلت قلبي حبًا وعشقًا
                <br />
                حينما أعود بذاكرتي إلى اللحظات التي عشناها، أبتسم وأطمئن
              </p>
            </div>
          </motion.div>
          <motion.div variants={childVariants} className="mt-6">
            <p className="text-[#7dd3e8] font-bold text-lg">زوجك وشريكك المحب</p>
            <p className="text-white/30 text-sm mt-1">سليمان ♡</p>
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-24 md:py-32 px-4" data-testid="map-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#152e3a] to-[#0f1f28]" />
        <motion.div
          className="relative max-w-7xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <div className="text-center mb-12">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <MapPin className="w-8 h-8 inline ml-3 text-[#7dd3e8]" />
              خريطة الرحلة الكاملة
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/50 text-lg">
              كيب تاون ← موسيل باي ← جاردن روت ← كيب تاون
            </motion.p>
            <motion.div variants={childVariants} className="flex justify-center gap-6 mt-6 flex-wrap">
              {stationData.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.accentColor }} />
                  <span className="text-white/60 text-sm">{s.title} - {s.themeEn}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div variants={childVariants} className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/40">
            {allActivities && allActivities.length > 0 && (
              <FullTripMap activities={allActivities} />
            )}
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-24 md:py-32 px-4" data-testid="stations-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1f28] to-[#132a36]" />
        <motion.div
          className="relative max-w-7xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <div className="text-center mb-16">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              محطات الرحلة
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/50 text-lg">
              4 محطات، كل واحدة بروح مختلفة
            </motion.p>
          </div>

          <div className="space-y-8 md:space-y-12">
            {stationData.map((station, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -60 : 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                data-testid={`station-${idx + 1}-section`}
              >
                <div className={`bg-gradient-to-l ${station.gradient} rounded-3xl overflow-hidden`}>
                  <div className="p-8 md:p-10">
                    <div className="flex flex-wrap items-start justify-between gap-6 mb-8">
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="bg-white/20 rounded-xl p-3">
                            <station.themeIcon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <span className="text-white/50 text-xs tracking-widest uppercase">{station.themeEn}</span>
                            <h3 className="text-2xl md:text-4xl font-bold text-white">{station.title}</h3>
                          </div>
                        </div>
                        <p className="text-white/60 text-sm">{station.subtitle} | {station.nights}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl px-5 py-2.5 flex items-center gap-2">
                          <span className="text-white/90 text-sm font-medium">{station.hotel}</span>
                          <Hotel className="w-4 h-4 text-white/60" />
                        </div>
                        <div className="bg-white/10 rounded-lg px-4 py-1.5">
                          <span className="text-white/70 text-xs">يوم {station.dayRange}</span>
                        </div>
                      </div>
                    </div>

                    {station.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-8">
                        {station.highlights.map((h, i) => (
                          <div key={i} className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
                            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                            <span className="text-white/90 text-sm">{h}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-white/8 backdrop-blur-sm rounded-2xl p-6">
                        <h4 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                          <Compass className="w-5 h-5 text-white/70" />
                          الفعاليات
                          <span className="text-white/40 text-sm font-normal mr-auto">{station.activities.length}</span>
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {station.activities.map((a, i) => (
                            <div key={i} className="text-white/70 text-sm flex items-center gap-2 py-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-white/30 shrink-0" />
                              {a}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="bg-white/8 backdrop-blur-sm rounded-2xl p-6">
                        <h4 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                          <Utensils className="w-5 h-5 text-white/70" />
                          المطاعم
                          <span className="text-white/40 text-sm font-normal mr-auto">{station.restaurants.length}</span>
                        </h4>
                        <div className="space-y-2">
                          {station.restaurants.map((r, i) => (
                            <div key={i} className="text-white/70 text-sm flex items-center gap-2 py-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400/50 shrink-0" />
                              {r}
                            </div>
                          ))}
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

      <section className="relative py-24 md:py-32 px-4" data-testid="schedule-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#132a36] to-[#0f1f28]" />
        <motion.div
          className="relative max-w-5xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <div className="text-center mb-14">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Calendar className="w-8 h-8 inline ml-3 text-[#7dd3e8]" />
              الجدول اليومي
            </motion.h2>
            <motion.p variants={childVariants} className="text-white/50 text-lg">
              12 يوم من المغامرات والذكريات
            </motion.p>
          </div>

          <motion.div variants={staggerChildren} className="space-y-3">
            {(days || []).map((day, i) => (
              <motion.div key={day.id} variants={childVariants}>
                <Link href={`/dashboard/${day.dayNumber}`}>
                  <div className="group bg-white/5 hover:bg-white/10 backdrop-blur-sm rounded-xl p-4 md:p-5 border border-white/5 hover:border-white/15 transition-all duration-300 cursor-pointer flex items-center gap-4" data-testid={`day-link-${day.dayNumber}`}>
                    <div className="bg-white/10 rounded-xl w-14 h-14 flex flex-col items-center justify-center shrink-0">
                      <span className="text-xl font-bold text-white">{day.dayNumber}</span>
                      <span className="text-[10px] text-white/50">يوم</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">{day.cityAr}</span>
                        <span className="text-white/30">—</span>
                        <span className="text-white/50 text-sm">{day.dateStr}</span>
                      </div>
                      <span className="text-white/40 text-sm">{day.themeAr} - {day.theme}</span>
                    </div>
                    <ChevronDown className="w-5 h-5 text-white/20 -rotate-90 group-hover:text-white/50 transition-colors shrink-0" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-20 md:py-28 px-4" data-testid="flights-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1f28] to-[#132a36]" />
        <motion.div
          className="relative max-w-4xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <div className="text-center mb-12">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              <Plane className="w-8 h-8 inline ml-3 text-[#7dd3e8]" />
              الطيران
            </motion.h2>
          </div>
          <motion.div variants={staggerChildren} className="grid md:grid-cols-2 gap-6">
            {[
              { leg: "الذهاب", route: "الرياض → الدوحة → كيب تاون", date: "20 أبريل 2026", gradient: "from-[#2a7f8f] to-[#1a5f6f]" },
              { leg: "العودة", route: "كيب تاون → الدوحة → الرياض", date: "2 مايو 2026", gradient: "from-[#6b5acd] to-[#4a3a9f]" },
            ].map((flight, i) => (
              <motion.div key={i} variants={childVariants}>
                <div className={`bg-gradient-to-bl ${flight.gradient} rounded-2xl p-6 md:p-8 text-center border border-white/10`}>
                  <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-4">
                    <Plane className={`w-7 h-7 text-white ${i === 1 ? "rotate-180" : ""}`} />
                  </div>
                  <div className="text-white/50 text-sm mb-2 tracking-wider uppercase">{flight.leg}</div>
                  <div className="text-xl md:text-2xl font-bold text-white mb-4">{flight.route}</div>
                  <div className="bg-white/15 rounded-xl px-4 py-2 inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-white/60" />
                    <span className="text-white/80 text-sm">{flight.date}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          <motion.div variants={childVariants} className="text-center mt-8">
            <Link href="/flights">
              <Button variant="outline" className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 rounded-full px-8" data-testid="link-flights-detail">
                تفاصيل الرحلات الكاملة
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-20 md:py-28 px-4" data-testid="destination-section">
        <div className="absolute inset-0 bg-gradient-to-b from-[#132a36] to-[#0f1f28]" />
        <motion.div
          className="relative max-w-5xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <div className="text-center mb-14">
            <motion.h2 variants={childVariants} className="text-3xl md:text-5xl font-bold text-white mb-4">
              لماذا جنوب أفريقيا؟
            </motion.h2>
          </div>
          <motion.div variants={staggerChildren} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Sun, title: "الطقس المثالي", desc: "طقس خريفي معتدل في أبريل، درجات الحرارة بين 15-25°C، مثالي للأنشطة الخارجية" },
              { icon: Mountain, title: "تنوع الطبيعة", desc: "جبال شاهقة، شواطئ ذهبية، غابات خضراء، محميات طبيعية وحياة برية فريدة" },
              { icon: Cloud, title: "مغامرات لا تنتهي", desc: "من القفز المظلي إلى السفاري، من كهوف عمرها ملايين السنين إلى أجمل طرق العالم" },
            ].map((item, i) => (
              <motion.div key={item.title} variants={childVariants}>
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-white/20 transition-all duration-300 h-full">
                  <div className="w-14 h-14 rounded-2xl bg-[#2a7f8f]/20 flex items-center justify-center mb-5">
                    <item.icon className="w-7 h-7 text-[#7dd3e8]" />
                  </div>
                  <h3 className="font-bold text-white text-xl mb-3">{item.title}</h3>
                  <p className="text-white/50 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-24 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1f28] to-[#0a161e]" />
        <motion.div
          className="relative max-w-4xl mx-auto text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={sectionVariants}
        >
          <motion.img
            src={logoImg}
            alt="سليمان وإسراء"
            className="w-24 md:w-32 mx-auto mb-8 invert opacity-40"
            variants={childVariants}
            data-testid="footer-logo"
          />
          <motion.div variants={staggerChildren} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {[
              { href: "/dashboard", icon: Calendar, label: "لوحة التخطيط", desc: "إدارة الأيام والفعاليات" },
              { href: "/love-messages", icon: Heart, label: "رسائل حب", desc: "رسائل من القلب" },
              { href: "/flights", icon: Plane, label: "الطيران", desc: "تفاصيل الرحلات" },
            ].map((link) => (
              <motion.div key={link.href} variants={childVariants}>
                <Link href={link.href}>
                  <div className="bg-white/5 hover:bg-white/10 rounded-2xl p-6 cursor-pointer border border-white/5 hover:border-white/15 transition-all duration-300" data-testid={`link-${link.label}`}>
                    <link.icon className="w-7 h-7 text-[#7dd3e8] mx-auto mb-3" />
                    <h3 className="font-bold text-white text-lg mb-1">{link.label}</h3>
                    <p className="text-white/40 text-sm">{link.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          <motion.p variants={childVariants} className="text-white/20 text-sm">
            رحلة العمر — شهر عسل سليمان وإسراء 2026
          </motion.p>
        </motion.div>
      </section>

    </div>
  );
}
