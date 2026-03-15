import { motion } from "framer-motion";
import { Home, Sun, Cloud, CloudRain, CloudSun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";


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
  sun: "text-amber-500",
  cloud: "text-gray-400",
  rain: "text-blue-500",
  "cloud-sun": "text-orange-400",
};

export default function Weather() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8]" dir="rtl">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200/30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/">
            <Button size="icon" variant="ghost" data-testid="button-go-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            <h1 className="text-lg font-bold text-[#2a5a6e]">الطقس</h1>
          </div>
          <div className="w-9" />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-l from-[#14b8a6] to-[#0d9488] border-0 text-white shadow-lg shadow-[#14b8a6]/15">
            <CardContent className="p-6 text-center">
              <Sun className="w-10 h-10 mx-auto mb-3 text-amber-300" />
              <h2 className="text-xl font-bold mb-2">الطقس خلال الرحلة</h2>
              <p className="text-white/85 text-sm leading-relaxed max-w-2xl mx-auto">
                يتميز الطقس خلال فترة أواخر أبريل إلى بداية مايو بطقس معتدل ولطيف، يُعد من أفضل أوقات السنة للزيارة. أعلى درجة حرارة: 22° - 25° مئوية خلال النهار. أخفض درجة حرارة: 12° - 15° مئوية خلال الليل.
              </p>
            </CardContent>
          </Card>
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
                className="hover-elevate"
              >
                <Card className="bg-white/90 backdrop-blur-sm border border-gray-100 text-center shadow-sm hover:shadow-md transition-shadow" data-testid={`weather-day-${day.date}`}>
                  <CardContent className="p-3">
                    <div className="text-xs text-gray-500 mb-1">{day.month}</div>
                    <div className="text-lg font-bold text-[#2a5a6e]">{day.date}</div>
                    <Icon className={`w-8 h-8 mx-auto my-2 ${iconColors[day.icon]}`} />
                    <div className="text-sm font-bold text-[#2a5a6e]">{day.high}°</div>
                    <div className="text-xs text-gray-500">{day.low}°</div>
                    {day.histAvg && (
                      <div className="text-[10px] text-gray-400 mt-1 bg-gray-50 rounded px-1.5 py-0.5 inline-block">معدل تاريخي</div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
