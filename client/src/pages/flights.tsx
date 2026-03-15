import { motion } from "framer-motion";
import { Plane, Clock, Home, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import flightImg from "@assets/9_1772358261684.jpg";

interface FlightLeg {
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  date: string;
  dateAr: string;
  flightNo: string;
  gate: string;
  seat: string;
}

const departureFlights: FlightLeg[] = [
  { from: "الرياض", to: "الدوحة", fromCode: "RUH", toCode: "DOH", departTime: "08:50pm", arriveTime: "09:50pm", duration: "1h25", date: "20 April 2026", dateAr: "٢٠ أبريل ٢٠٢٦", flightNo: "QR 1184", gate: "B12", seat: "14A" },
  { from: "الدوحة", to: "كيب تاون", fromCode: "DOH", toCode: "CPT", departTime: "02:30am", arriveTime: "02:50pm", duration: "9h50", date: "21 April 2026", dateAr: "٢١ أبريل ٢٠٢٦", flightNo: "QR 1369", gate: "C08", seat: "22A" },
];

const returnFlights: FlightLeg[] = [
  { from: "كيب تاون", to: "الدوحة", fromCode: "CPT", toCode: "DOH", departTime: "01:00pm", arriveTime: "11:35pm", duration: "9h35", date: "02 May 2026", dateAr: "٢ مايو ٢٠٢٦", flightNo: "QR 1370", gate: "A04", seat: "18A" },
  { from: "الدوحة", to: "الرياض", fromCode: "DOH", toCode: "RUH", departTime: "03:40am", arriveTime: "05:10am", duration: "1h30", date: "03 May 2026", dateAr: "٣ مايو ٢٠٢٦", flightNo: "QR 1183", gate: "D15", seat: "8A" },
];

function BoardingPass({ leg, index, isReturn }: { leg: FlightLeg; index: number; isReturn: boolean }) {
  const accentColor = isReturn ? "#8b5cf6" : "#14b8a6";
  const accentGradient = isReturn ? "from-[#8b5cf6] to-[#7c3aed]" : "from-[#14b8a6] to-[#0d9488]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15 }}
      className="relative"
      data-testid={`boarding-pass-${index}`}
    >
      <div className="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-100">
        <div className={`bg-gradient-to-l ${accentGradient} px-5 py-3 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Plane className="w-4 h-4 text-white" />
            <span className="text-white font-bold text-sm tracking-wider">BOARDING PASS</span>
          </div>
          <span className="text-white/90 text-xs font-mono">{leg.flightNo}</span>
        </div>

        <div className="p-5" dir="rtl">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-gray-800 tracking-wider font-mono">{leg.fromCode}</div>
              <div className="text-sm text-gray-500 mt-1">{leg.from}</div>
              <div className="text-lg font-bold mt-1" style={{ color: accentColor }}>{leg.departTime}</div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1 px-2">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-3 h-3" />
                <span>{leg.duration}</span>
              </div>
              <div className="w-full relative flex items-center">
                <div className="h-[2px] flex-1 bg-gray-200" />
                <div className="w-8 h-8 rounded-full flex items-center justify-center mx-1" style={{ backgroundColor: accentColor + "15" }}>
                  <Plane className="w-4 h-4 -rotate-90" style={{ color: accentColor }} />
                </div>
                <div className="h-[2px] flex-1 bg-gray-200" />
              </div>
              <div className="text-[10px] text-gray-400">{leg.dateAr}</div>
            </div>

            <div className="text-center flex-1">
              <div className="text-3xl font-black text-gray-800 tracking-wider font-mono">{leg.toCode}</div>
              <div className="text-sm text-gray-500 mt-1">{leg.to}</div>
              <div className="text-lg font-bold mt-1" style={{ color: accentColor }}>{leg.arriveTime}</div>
            </div>
          </div>

          <div className="border-t-2 border-dashed border-gray-200 pt-4 relative">
            <div className="absolute -right-7 -top-3 w-6 h-6 rounded-full bg-gray-50" />
            <div className="absolute -left-7 -top-3 w-6 h-6 rounded-full bg-gray-50" />

            <div className="grid grid-cols-4 gap-3 text-center">
              <div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">الراكب</div>
                <div className="text-xs font-bold text-gray-700">سليمان وإسراء</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">البوابة</div>
                <div className="text-sm font-bold font-mono" style={{ color: accentColor }}>{leg.gate}</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">المقعد</div>
                <div className="text-sm font-bold font-mono" style={{ color: accentColor }}>{leg.seat}</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">الدرجة</div>
                <div className="text-xs font-bold text-gray-700">اقتصادية</div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-center">
            <div className="flex gap-[2px]" data-testid={`barcode-${index}`}>
              {Array.from({ length: 40 }, (_, i) => {
                const seed = (index * 40 + i) * 2654435761;
                const hash = ((seed >>> 0) % 100) / 100;
                return (
                  <div
                    key={i}
                    className="bg-gray-800"
                    style={{
                      width: hash > 0.5 ? "2px" : "1px",
                      height: "28px",
                      opacity: 0.7 + (hash * 0.3),
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Flights() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8f6f3] to-[#f0ebe5]" dir="rtl">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200/50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/">
            <Button size="icon" variant="ghost" data-testid="button-go-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-[#14b8a6]" />
            <h1 className="text-lg font-bold text-gray-800">معلومات الطيران</h1>
          </div>
          <div className="w-9" />
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl overflow-hidden shadow-lg"
        >
          <img src={flightImg} alt="معلومات الرحلة" className="w-full h-auto" data-testid="flight-header-image" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-gray-200/50 text-center shadow-sm"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Users className="w-5 h-5 text-[#14b8a6]" />
            <span className="font-bold text-gray-700">المسافرون</span>
          </div>
          <p className="text-xl font-bold text-gray-800">سليمان وإسراء</p>
          <p className="text-sm text-gray-500 mt-1">شهر العسل — جنوب أفريقيا 2026</p>
        </motion.div>

        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-[#14b8a6] text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-md shadow-[#14b8a6]/20">
              <Plane className="w-4 h-4" />
              الذهاب
            </div>
            <span className="text-sm text-gray-500">الرياض ← الدوحة ← كيب تاون</span>
          </div>
          <div className="space-y-4">
            {departureFlights.map((f, i) => (
              <BoardingPass key={i} leg={f} index={i} isReturn={false} />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-[#8b5cf6] text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-md shadow-[#8b5cf6]/20">
              <Plane className="w-4 h-4 rotate-180" />
              العودة
            </div>
            <span className="text-sm text-gray-500">كيب تاون ← الدوحة ← الرياض</span>
          </div>
          <div className="space-y-4">
            {returnFlights.map((f, i) => (
              <BoardingPass key={i} leg={f} index={i + 2} isReturn={true} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
