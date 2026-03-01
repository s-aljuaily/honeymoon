import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Calendar, Hotel, MapPin, Compass, ChevronLeft, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Day, Hotel as HotelType } from "@shared/schema";
import heroImg from "@assets/1_1772358261678.jpg";
import messageImg from "@assets/2_1772358261682.jpg";
import saImg from "@assets/3_1772358261682.jpg";
import { useEffect, useState } from "react";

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

export default function Home() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });

  const totalActivities = days?.length ? days.length * 3 : 0;
  const cities = ["كيب تاون", "موسيل باي", "جاردن روت"];

  const stats = [
    { icon: Calendar, label: "أيام الرحلة", value: days?.length || 12, color: "from-teal-500 to-cyan-500" },
    { icon: Hotel, label: "الفنادق", value: hotels?.length || 4, color: "from-amber-500 to-orange-500" },
    { icon: Compass, label: "الفعاليات", value: totalActivities, color: "from-rose-500 to-pink-500" },
    { icon: MapPin, label: "المدن", value: cities.length, color: "from-indigo-500 to-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] dark:from-[#1a1a2e] dark:to-[#16213e]">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0">
          <img src={heroImg} alt="Honeymoon" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/70" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative z-10 text-center px-4 max-w-3xl mx-auto"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mb-6"
          >
            <span className="text-white/70 text-sm md:text-base tracking-widest">20 / 04 / 2026</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg md:text-xl text-[#b8d4e3] mb-3 font-light"
          >
            سفرة الأحلام وجمال الأرواح
          </motion.h2>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-tight"
          >
            شهر عسل إسراء و سليمان
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mb-10"
          >
            <CountdownTimer />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
          >
            <Link href="/days/1">
              <Button
                size="lg"
                className="bg-[#2a7f8f] text-white text-lg px-10 py-6 rounded-full border-[#2a7f8f]"
                data-testid="button-start-journey"
              >
                <Plane className="ml-2 w-5 h-5" />
                ابدأ الرحلة
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="animate-bounce text-white/60">
            <ChevronLeft className="w-6 h-6 rotate-[-90deg]" />
          </div>
        </motion.div>
      </section>

      <section className="py-16 md:py-24 px-4" data-testid="message-section">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative rounded-2xl overflow-hidden">
            <img src={messageImg} alt="رسالة" className="w-full h-auto" />
          </div>
        </motion.div>
      </section>

      <section className="py-16 md:py-20 px-4" data-testid="destination-section">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto text-center"
        >
          <div className="rounded-2xl overflow-hidden mb-12">
            <img src={saImg} alt="جنوب أفريقيا" className="w-full h-auto" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-white/80 dark:bg-white/10 backdrop-blur-sm rounded-xl p-4 md:p-6 text-center border border-white/40 dark:border-white/10"
                data-testid={`stat-${stat.label}`}
              >
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-3`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-[#2a5a6e] dark:text-[#7dd3e8] mb-1">{stat.value}</div>
                <div className="text-sm text-[#5a7a8a] dark:text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="py-16 md:py-20 px-4" data-testid="schedule-section">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center text-[#2a5a6e] dark:text-[#7dd3e8] mb-12">
            جدول الرحلة
          </h2>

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
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="hover-elevate"
              >
                <Link href={`/days/${phase.days.includes("-") ? phase.days.split(" - ")[0] : phase.days}`}>
                  <div className={`bg-gradient-to-l ${phase.color} rounded-xl p-5 md:p-6 cursor-pointer flex flex-wrap items-center justify-between gap-4`} data-testid={`schedule-phase-${i}`}>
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
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="py-16 md:py-20 px-4" data-testid="quick-links-section">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-[#2a5a6e] dark:text-[#7dd3e8] mb-10">
            المزيد
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { href: "/flights", icon: Plane, label: "معلومات الطيران", desc: "تفاصيل الرحلات والمواعيد", color: "from-[#2a7f8f] to-[#1a6f7f]" },
              { href: "/weather", icon: Calendar, label: "الطقس", desc: "توقعات الطقس اليومية", color: "from-[#5a8f6f] to-[#3a7f4f]" },
              { href: "/love-letter", icon: Compass, label: "رسالة حب", desc: "رسالة خاصة من القلب", color: "from-[#8f5a6f] to-[#7f3a5f]" },
            ].map((link, i) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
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
        </div>
      </section>

      <section className="py-12 px-4 text-center" data-testid="footer-section">
        <div className="max-w-2xl mx-auto">
          <p className="text-[#5a7a8a] dark:text-gray-400 text-sm">
            رحلة العمر - شهر عسل سليمان وإسراء 2026
          </p>
        </div>
      </section>
    </div>
  );
}
