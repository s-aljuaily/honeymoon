import { motion } from "framer-motion";
import { Sun, Cloud, CloudRain, CloudSun, Thermometer } from "lucide-react";

interface WeatherDay {
  date: number;
  month: string;
  icon: "sun" | "cloud" | "rain" | "cloud-sun";
  high: number;
  low: number;
  histAvg?: boolean;
}

const weatherData: WeatherDay[] = [
  { date: 19, month: "أبريل", icon: "rain", high: 21, low: 12 },
  { date: 20, month: "أبريل", icon: "rain", high: 21, low: 13 },
  { date: 21, month: "أبريل", icon: "cloud-sun", high: 21, low: 12 },
  { date: 22, month: "أبريل", icon: "sun", high: 21, low: 14 },
  { date: 23, month: "أبريل", icon: "sun", high: 20, low: 13 },
  { date: 24, month: "أبريل", icon: "cloud", high: 20, low: 14 },
  { date: 25, month: "أبريل", icon: "cloud-sun", high: 22, low: 11, histAvg: true },
  { date: 26, month: "أبريل", icon: "rain", high: 22, low: 11, histAvg: true },
  { date: 27, month: "أبريل", icon: "rain", high: 22, low: 11, histAvg: true },
  { date: 28, month: "أبريل", icon: "rain", high: 22, low: 11, histAvg: true },
  { date: 29, month: "أبريل", icon: "cloud", high: 22, low: 11, histAvg: true },
  { date: 30, month: "أبريل", icon: "cloud-sun", high: 22, low: 11, histAvg: true },
  { date: 1, month: "مايو", icon: "cloud", high: 22, low: 11, histAvg: true },
  { date: 2, month: "مايو", icon: "cloud-sun", high: 22, low: 11, histAvg: true },
];

const iconMap = {
  sun: Sun,
  cloud: Cloud,
  rain: CloudRain,
  "cloud-sun": CloudSun,
};

const iconColors = {
  sun: "text-amber-400",
  cloud: "text-white/50",
  rain: "text-blue-400",
  "cloud-sun": "text-orange-400",
};

export default function Weather() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1923] via-[#162233] to-[#0f1923] pb-24" dir="rtl">
      <div className="sticky top-0 z-40 bg-[#0f1923]/90 backdrop-blur-xl border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center justify-center gap-2">
          <Sun className="w-5 h-5 text-amber-400" />
          <h1 className="text-lg font-bold text-white/90">الطقس</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="bg-gradient-to-l from-[#14b8a6] to-[#0d9488] rounded-2xl p-6 text-center border border-white/[0.10]">
            <Thermometer className="w-8 h-8 mx-auto mb-3 text-white/90" />
            <h2 className="text-xl font-bold text-white mb-2">الطقس خلال الرحلة</h2>
            <p className="text-white/85 text-sm leading-relaxed max-w-2xl mx-auto">
              يتميز الطقس خلال فترة أواخر أبريل إلى بداية مايو بطقس معتدل ولطيف، يُعد من أفضل أوقات السنة للزيارة. أعلى درجة حرارة: 22° - 25° مئوية خلال النهار. أخفض درجة حرارة: 12° - 15° مئوية خلال الليل.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3" data-testid="weather-grid">
          {weatherData.map((day, i) => {
            const Icon = iconMap[day.icon];
            return (
              <motion.div
                key={`${day.month}-${day.date}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="bg-white/[0.08] backdrop-blur-sm border border-white/[0.10] rounded-xl text-center p-3 hover:bg-white/[0.12] transition-colors" data-testid={`weather-day-${day.date}`}>
                  <div className="text-xs text-white/55 mb-1">{day.month}</div>
                  <div className="text-lg font-bold text-white/90">{day.date}</div>
                  <Icon className={`w-8 h-8 mx-auto my-2 ${iconColors[day.icon]}`} />
                  <div className="text-sm font-bold text-white/90">{day.high}°</div>
                  <div className="text-xs text-white/55">{day.low}°</div>
                  {day.histAvg && (
                    <div className="text-[10px] text-white/40 mt-1 bg-white/[0.08] rounded px-1.5 py-0.5 inline-block">معدل تاريخي</div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
