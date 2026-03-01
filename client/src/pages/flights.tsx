import { motion } from "framer-motion";
import { Plane, Clock, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import flightImg from "@assets/9_1772358261684.jpg";

interface FlightLeg {
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  date: string;
}

const departureFlights: FlightLeg[] = [
  { from: "الرياض", to: "الدوحة", departTime: "08:50pm", arriveTime: "09:50pm", duration: "1h25", date: "20 April 2026" },
  { from: "مطار حمد الدولي", to: "الدوحة", departTime: "02:30am", arriveTime: "09:50pm", duration: "4h50", date: "21 April 2026" },
  { from: "الدوحة", to: "كيب تاون", departTime: "11:30am", arriveTime: "02:50am", duration: "9h50", date: "21 April 2026" },
];

const returnFlights: FlightLeg[] = [
  { from: "كيب تاون", to: "الدوحة", departTime: "01:00pm", arriveTime: "11:35pm", duration: "9h35", date: "02 May 2026" },
  { from: "مطار حمد الدولي", to: "الدوحة", departTime: "02:10am", arriveTime: "11:35pm", duration: "2h35", date: "03 May 2026" },
  { from: "الدوحة", to: "كيب تاون", departTime: "03:40am", arriveTime: "02:10am", duration: "1h30", date: "03 May 2026" },
];

function FlightCard({ leg, index }: { leg: FlightLeg; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="hover-elevate"
    >
      <Card className="bg-white/80 dark:bg-white/5 backdrop-blur-sm border-0">
        <CardContent className="p-5">
          <div className="text-xs text-muted-foreground mb-3">{leg.date}</div>
          <div className="flex items-center justify-between gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-[#2a5a6e] dark:text-[#7dd3e8]">{leg.from}</div>
              <div className="text-sm text-muted-foreground">{leg.departTime}</div>
            </div>
            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                {leg.duration}
              </div>
              <div className="w-full h-px bg-[#2a7f8f]/30 relative">
                <Plane className="w-4 h-4 text-[#2a7f8f] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-90deg]" />
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-[#2a5a6e] dark:text-[#7dd3e8]">{leg.to}</div>
              <div className="text-sm text-muted-foreground">{leg.arriveTime}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Flights() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] dark:from-[#1a1a2e] dark:to-[#16213e]" dir="rtl">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#1a1a2e]/80 backdrop-blur-lg border-b border-white/30 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/">
            <Button size="icon" variant="ghost" data-testid="button-go-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold text-[#2a5a6e] dark:text-[#7dd3e8]">معلومات الطيران</h1>
          <div className="w-9" />
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl overflow-hidden"
        >
          <img src={flightImg} alt="معلومات الرحلة" className="w-full h-auto" />
        </motion.div>

        <div>
          <div className="flex items-center gap-3 mb-4">
            <Badge className="bg-[#2a7f8f] text-white border-[#2a7f8f]">الذهاب</Badge>
            <span className="text-sm text-muted-foreground">الرياض → الدوحة → كيب تاون</span>
          </div>
          <div className="space-y-3">
            {departureFlights.map((f, i) => (
              <FlightCard key={i} leg={f} index={i} />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-4">
            <Badge className="bg-[#8f6f4a] text-white border-[#8f6f4a]">العودة</Badge>
            <span className="text-sm text-muted-foreground">كيب تاون → الدوحة → الرياض</span>
          </div>
          <div className="space-y-3">
            {returnFlights.map((f, i) => (
              <FlightCard key={i} leg={f} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
