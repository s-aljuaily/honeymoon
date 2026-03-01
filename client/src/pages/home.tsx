import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Hotel, MapPin, Compass, ChevronLeft, ChevronRight, Plane, Heart, Sun, Cloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Day, Hotel as HotelType } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";
import bgImg from "@assets/سفرة_الاحلام_وجمال_الارواح_(43_x_29.7_بوصة)_(49_x_29.7_بوصة)_1772359454508.png";
import { useEffect, useState, useCallback } from "react";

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
          <div className="bg-white/20 backdrop-blur-md rounded-lg px-3 py-2 md:px-5 md:py-3 min-w-[60px] md:min-w-[80px] border border-white/20">
            <span className="text-2xl md:text-4xl font-bold text-white">{String(unit.value).padStart(2, "0")}</span>
          </div>
          <span className="text-xs md:text-sm text-white/80 mt-1 block">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

const slides = [
  "hero",
  "message",
  "southAfrica",
  "schedule",
  "station1",
  "station2",
  "station3",
  "station4",
  "flights",
  "links",
] as const;

const stationData = [
  {
    title: "المحطة الأولى - كيب تاون",
    subtitle: "21 - 25 أبريل | 4 ليالي",
    hotel: "Lion's Eye - كامبس باي",
    theme: "المغامرة - ADVENTURE",
    color: "from-[#2a7f8f] to-[#1a5f6f]",
    activities: ["جولة الهليكوبتر من V&A Waterfront", "جبل الطاولة - التلفريك", "شاطئ البطاريق - Boulders Beach", "رأس الرجاء الصالح - Cape Point", "الزحليقة الصيفية - Toboggan", "الدبابات - Atlantis Dunes", "المشي على شاطئ Camps Bay", "جلسة تصوير وقت الغروب", "جولة قارب من الووترفرونت", "حي بو-كاب الملون"],
    restaurants: ["Gold Restaurant", "Ocean Basket", "Jerry's Burger Bar", "Col'Cacchio", "Coco Safar", "Bootlegger Coffee", "The Company's Garden Restaurant"],
  },
  {
    title: "المحطة الثانية - موسيل باي",
    subtitle: "25 - 26 أبريل | 1 ليلة",
    hotel: "Garden Route Game Lodge",
    theme: "الطبيعة - NATURE",
    color: "from-[#4a8f5f] to-[#2a6f3f]",
    activities: ["رحلة سفاري - Game Drive", "جولة في الطبيعة"],
    restaurants: ["مطعم اللودج"],
  },
  {
    title: "المحطة الثالثة - جاردن روت",
    subtitle: "26 - 30 أبريل | 4 ليالي",
    hotel: "Views Boutique Hotel & Spa",
    theme: "الاسترخاء - CHILLING",
    color: "from-[#8f6f4a] to-[#6f4f2a]",
    activities: ["كهوف كانجو - Cango Caves", "حديقة القرود", "حديقة الطيور", "جولة قارب كنيسنا", "تسيتسيكاما National Park", "حديقة الفيلة", "القفز المظلي - Sky Diving", "زيبلاين - Zipline", "التجديف في Wilderness", "مشاهدة الغيوم والضباب", "أجمل طريق في العالم"],
    restaurants: ["Pomodoro Wilderness", "Salinas Beach", "Enrico على البحر", "Peppermill", "Zinzi", "Ilali"],
  },
  {
    title: "المحطة الرابعة - كيب تاون",
    subtitle: "30 أبريل - 2 مايو | 3 ليالي",
    hotel: "Rockefeller - فورشور",
    theme: "الاستكشاف - EXPLORING",
    color: "from-[#5a4a8f] to-[#3a2a6f]",
    activities: ["ترام فرانشوك - Wine Tram", "التسوق في Canal Walk", "Old Biscuit Mill Market", "Cableway Sunset Ride", "كافيهات Long Street", "Greenmarket Square", "Mojo Market", "Norval Foundation Sculpture Garden"],
    restaurants: ["Eastern Food Bazaar", "Nineteen 89", "Moro Gelato", "Trinity Premium Coffee", "The Pot Luck Club"],
  },
];

export default function Home() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const [currentSlide, setCurrentSlide] = useState(0);

  const totalSlides = slides.length;

  const goTo = useCallback((index: number) => {
    if (index >= 0 && index < totalSlides) setCurrentSlide(index);
  }, [totalSlides]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") goTo(currentSlide + 1);
      if (e.key === "ArrowRight" || e.key === "ArrowUp") goTo(currentSlide - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentSlide, goTo]);

  const stats = [
    { icon: Calendar, label: "أيام الرحلة", value: days?.length || 12, color: "from-teal-500 to-cyan-500" },
    { icon: Hotel, label: "الفنادق", value: hotels?.length || 4, color: "from-amber-500 to-orange-500" },
    { icon: Compass, label: "الفعاليات", value: "35+", color: "from-rose-500 to-pink-500" },
    { icon: MapPin, label: "المدن", value: 3, color: "from-indigo-500 to-purple-500" },
  ];

  const renderSlide = (index: number) => {
    const slideType = slides[index];

    switch (slideType) {
      case "hero":
        return (
          <div className="relative min-h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
            <div className="absolute inset-0">
              <img src={bgImg} alt="Background" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/80" />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative z-10 text-center px-4 max-w-3xl mx-auto"
            >
              <motion.img
                src={logoImg}
                alt="سليمان وإسراء"
                className="w-40 md:w-56 mx-auto mb-6 invert"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                data-testid="logo-image"
              />
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                <span className="text-white/70 text-sm md:text-base tracking-widest">20 / 04 / 2026</span>
              </motion.div>
              <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-lg md:text-xl text-[#b8d4e3] mb-3 mt-3 font-light"
              >
                سفرة الأحلام وجمال الأرواح
              </motion.h2>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-8 leading-tight"
              >
                شهر عسل في جنوب أفريقيا
              </motion.h1>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
                <CountdownTimer />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }} className="mt-8 flex gap-4 justify-center flex-wrap">
                <Link href="/dashboard">
                  <Button size="lg" className="bg-[#2a7f8f] text-white text-lg px-8 py-6 rounded-full" data-testid="button-dashboard">
                    لوحة التخطيط
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="text-white border-white/40 text-lg px-8 py-6 rounded-full bg-white/10 backdrop-blur-sm" onClick={() => goTo(1)} data-testid="button-start-presentation">
                  عرض الرحلة
                </Button>
              </motion.div>
            </motion.div>
          </div>
        );

      case "message":
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1a3a4a] to-[#0f2530] px-4" data-testid="message-section">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl mx-auto text-center"
            >
              <Heart className="w-12 h-12 text-rose-400 fill-rose-400 mx-auto mb-8" />
              <p className="text-xl md:text-2xl lg:text-3xl leading-loose text-white/90 font-medium mb-6">
                زوجتي العزيزة إسراء
              </p>
              <p className="text-lg md:text-xl leading-loose text-white/70">
                كل يوم يمضي يزيدني يقينًا بأنك أعظم اختياراتي
                <br />
                وبداخلي أعماق سكنت وتغلغلت قلبي حبًا وعشقًا
                <br />
                حينما أعود بذاكرتي إلى اللحظات التي عشناها، أبتسم وأطمئن
              </p>
              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-[#7dd3e8] font-bold">زوجك وشريكك المحب</p>
                <p className="text-white/50 text-sm mt-1">سليمان</p>
              </div>
            </motion.div>
          </div>
        );

      case "southAfrica":
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] px-4" data-testid="destination-section">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-5xl mx-auto text-center"
            >
              <h2 className="text-3xl md:text-5xl font-bold text-[#2a5a6e] mb-4">جنوب أفريقيا</h2>
              <p className="text-[#5a7a8a] text-lg mb-10">وجهة ساحرة تجمع بين الطبيعة الخلابة والمغامرة والثقافة الغنية</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-10">
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15, duration: 0.5 }}
                    className="bg-white/80 backdrop-blur-sm rounded-xl p-4 md:p-6 text-center border border-white/40"
                    data-testid={`stat-${stat.label}`}
                  >
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-3`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-3xl md:text-4xl font-bold text-[#2a5a6e] mb-1">{stat.value}</div>
                    <div className="text-sm text-[#5a7a8a]">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-right">
                {[
                  { icon: Sun, title: "الطقس", desc: "طقس خريفي معتدل في أبريل، درجات الحرارة بين 15-25°C" },
                  { icon: MapPin, title: "المسار", desc: "كيب تاون ← موسيل باي ← جاردن روت ← كيب تاون" },
                  { icon: Cloud, title: "الطبيعة", desc: "جبال، شواطئ، غابات، محميات طبيعية، وحياة برية" },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.15 }}
                    className="bg-white/60 rounded-xl p-5 border border-white/40"
                  >
                    <item.icon className="w-8 h-8 text-[#2a7f8f] mb-3" />
                    <h3 className="font-bold text-[#2a5a6e] mb-1">{item.title}</h3>
                    <p className="text-sm text-[#5a7a8a]">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        );

      case "schedule":
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] px-4" data-testid="schedule-section">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-5xl mx-auto w-full"
            >
              <h2 className="text-3xl md:text-5xl font-bold text-center text-[#2a5a6e] mb-12">جدول الرحلة</h2>
              <div className="grid gap-4">
                {[
                  { days: "1 - 4", dates: "21 - 25 أبريل", nights: "4 ليالي", theme: "المغامرة", themeEn: "ADVENTURE", city: "كيب تاون", hotel: "Lion's Eye", color: "from-[#2a7f8f] to-[#1a5f6f]" },
                  { days: "5", dates: "25 - 26 أبريل", nights: "1 ليلة", theme: "الطبيعة", themeEn: "NATURE", city: "موسيل باي", hotel: "Garden Route Game Lodge", color: "from-[#4a8f5f] to-[#2a6f3f]" },
                  { days: "6 - 9", dates: "26 - 30 أبريل", nights: "4 ليالي", theme: "الاسترخاء", themeEn: "CHILLING", city: "جاردن روت", hotel: "Views Boutique Hotel", color: "from-[#8f6f4a] to-[#6f4f2a]" },
                  { days: "10 - 12", dates: "30 أبريل - 2 مايو", nights: "3 ليالي", theme: "الاستكشاف", themeEn: "EXPLORING", city: "كيب تاون", hotel: "Rockefeller", color: "from-[#5a4a8f] to-[#3a2a6f]" },
                ].map((phase, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="hover-elevate cursor-pointer"
                    onClick={() => goTo(4 + i)}
                  >
                    <div className={`bg-gradient-to-l ${phase.color} rounded-xl p-5 md:p-6 flex flex-wrap items-center justify-between gap-4`} data-testid={`schedule-phase-${i}`}>
                      <div className="flex items-center gap-4 flex-wrap">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 text-center min-w-[70px]">
                          <div className="text-2xl font-bold text-white">{phase.days}</div>
                          <div className="text-xs text-white/70">يوم</div>
                        </div>
                        <div>
                          <div className="text-white font-bold text-lg">{phase.theme} - {phase.themeEn}</div>
                          <div className="text-white/80 text-sm">{phase.city}</div>
                          <div className="text-white/60 text-xs">{phase.dates} | {phase.nights}</div>
                        </div>
                      </div>
                      <div className="bg-white/15 backdrop-blur-sm rounded-lg px-4 py-2">
                        <div className="text-white text-sm font-medium">{phase.hotel}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        );

      case "station1":
      case "station2":
      case "station3":
      case "station4": {
        const idx = parseInt(slideType.replace("station", "")) - 1;
        const station = stationData[idx];
        return (
          <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${station.color} px-4`} data-testid={`station-${idx + 1}-section`}>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-5xl mx-auto w-full"
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">{station.title}</h2>
                <p className="text-white/70 text-lg">{station.subtitle}</p>
                <p className="text-white/60 text-sm mt-1">{station.theme}</p>
                <div className="bg-white/15 backdrop-blur-sm rounded-lg px-4 py-2 inline-block mt-3">
                  <Hotel className="w-4 h-4 inline ml-2 text-white/80" />
                  <span className="text-white/90 text-sm">{station.hotel}</span>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <h3 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
                    <Compass className="w-5 h-5" /> الفعاليات
                  </h3>
                  <ul className="space-y-2">
                    {station.activities.map((a, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="text-white/80 flex items-center gap-2 text-sm"
                      >
                        <span className="w-2 h-2 rounded-full bg-white/40 shrink-0" />
                        {a}
                      </motion.li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <h3 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5" /> المطاعم
                  </h3>
                  <ul className="space-y-2">
                    {station.restaurants.map((r, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 + 0.2 }}
                        className="text-white/80 flex items-center gap-2 text-sm"
                      >
                        <span className="w-2 h-2 rounded-full bg-amber-400/60 shrink-0" />
                        {r}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        );
      }

      case "flights":
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] px-4" data-testid="flights-slide">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto w-full"
            >
              <h2 className="text-3xl md:text-5xl font-bold text-center text-[#2a5a6e] mb-10">
                <Plane className="w-8 h-8 inline ml-3" />
                معلومات الطيران
              </h2>
              <div className="grid gap-4">
                {[
                  { leg: "الذهاب", route: "الرياض ← الدوحة ← كيب تاون", date: "20 أبريل 2026", color: "from-[#2a7f8f] to-[#1a6f7f]" },
                  { leg: "العودة", route: "كيب تاون ← الدوحة ← الرياض", date: "2 مايو 2026", color: "from-[#5a4a8f] to-[#3a2a6f]" },
                ].map((flight, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.2 }}
                    className={`bg-gradient-to-l ${flight.color} rounded-xl p-6 text-white`}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div>
                        <div className="text-sm text-white/60 mb-1">{flight.leg}</div>
                        <div className="text-xl font-bold">{flight.route}</div>
                      </div>
                      <div className="bg-white/15 rounded-lg px-4 py-2">
                        <Calendar className="w-4 h-4 inline ml-2" />
                        <span className="text-sm">{flight.date}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <Link href="/flights">
                  <Button variant="outline" className="border-[#2a7f8f] text-[#2a7f8f]" data-testid="link-flights-detail">
                    تفاصيل الرحلات الكاملة
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        );

      case "links":
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] px-4" data-testid="links-slide">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto w-full text-center"
            >
              <img src={logoImg} alt="سليمان وإسراء" className="w-28 md:w-36 mx-auto mb-8" data-testid="footer-logo" />
              <h2 className="text-3xl md:text-4xl font-bold text-[#2a5a6e] mb-10">روابط سريعة</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                {[
                  { href: "/dashboard", icon: Calendar, label: "لوحة التخطيط", desc: "إدارة الفعاليات والمطاعم", color: "from-[#2a7f8f] to-[#1a6f7f]" },
                  { href: "/love-messages", icon: Heart, label: "رسائل حب", desc: "رسائل من القلب", color: "from-[#8f5a6f] to-[#7f3a5f]" },
                  { href: "/flights", icon: Plane, label: "معلومات الطيران", desc: "تفاصيل الرحلات والمواعيد", color: "from-[#5a4a8f] to-[#3a2a6f]" },
                ].map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="hover-elevate"
                  >
                    <Link href={link.href}>
                      <div className={`bg-gradient-to-l ${link.color} rounded-xl p-6 cursor-pointer text-center text-white`} data-testid={`link-${link.label}`}>
                        <link.icon className="w-8 h-8 mx-auto mb-3" />
                        <h3 className="font-bold text-lg mb-1">{link.label}</h3>
                        <p className="text-white/70 text-sm">{link.desc}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
              <p className="text-[#5a7a8a] text-sm">رحلة العمر - شهر عسل سليمان وإسراء 2026</p>
            </motion.div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative" dir="rtl">
      {currentSlide > 0 && (
        <div className="fixed top-4 left-4 z-50 flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            className="bg-white/20 backdrop-blur-sm text-white rounded-full w-10 h-10"
            onClick={() => goTo(currentSlide - 1)}
            data-testid="button-prev-slide"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      )}

      {currentSlide < totalSlides - 1 && (
        <div className="fixed top-4 left-20 z-50">
          <Button
            size="icon"
            variant="ghost"
            className="bg-white/20 backdrop-blur-sm text-white rounded-full w-10 h-10"
            onClick={() => goTo(currentSlide + 1)}
            data-testid="button-next-slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>
      )}

      {currentSlide > 0 && (
        <div className="fixed top-4 right-4 z-50">
          <Button
            size="sm"
            variant="ghost"
            className="bg-white/20 backdrop-blur-sm text-white rounded-full px-4"
            onClick={() => goTo(0)}
            data-testid="button-home-slide"
          >
            الرئيسية
          </Button>
        </div>
      )}

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${i === currentSlide ? "bg-white w-8" : "bg-white/40"}`}
            data-testid={`dot-slide-${i}`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {renderSlide(currentSlide)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
