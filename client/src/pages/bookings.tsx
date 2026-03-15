import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Ticket, CheckCircle2, ExternalLink, Calendar, Globe, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Day, Activity, Restaurant } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface BookingItem {
  id: number;
  type: "activity" | "restaurant";
  nameAr: string;
  dayNumber: number;
  dateStr: string;
  bookingStatus: string | null;
  bookingUrl: string | null;
  directionsUrl: string | null;
  mapUrl: string | null;
  officialWebsite: string | null;
}

function BookingCard({ item }: { item: BookingItem }) {
  const isBooked = item.bookingStatus === "booked";

  const toggleMutation = useMutation({
    mutationFn: async () => {
      const endpoint = item.type === "activity" ? `/api/activities/${item.id}` : `/api/restaurants/${item.id}`;
      const newStatus = isBooked ? "pending" : "booked";
      await apiRequest("PATCH", endpoint, { bookingStatus: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-4 transition-all border ${
        isBooked
          ? "bg-green-500/10 border-green-500/20"
          : "bg-white/[0.06] border-white/[0.08]"
      }`}
      data-testid={`booking-item-${item.type}-${item.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge variant="secondary" className={`text-[10px] ${item.type === "activity" ? "bg-teal-500/20 text-teal-300" : "bg-amber-500/20 text-amber-300"}`}>
              {item.type === "activity" ? "فعالية" : "مطعم"}
            </Badge>
            <span className="text-white/50 text-xs">يوم {item.dayNumber} — {item.dateStr}</span>
          </div>
          <h3 className={`font-bold text-sm ${isBooked ? "text-green-300" : "text-white/90"}`}>
            {item.nameAr}
          </h3>
        </div>

        <motion.button
          onClick={() => toggleMutation.mutate()}
          disabled={toggleMutation.isPending}
          whileTap={{ scale: 0.85 }}
          className={`shrink-0 rounded-full p-2 transition-all ${
            isBooked
              ? "bg-green-500/20"
              : "bg-white/[0.06] hover:bg-white/[0.1]"
          }`}
          data-testid={`booking-toggle-${item.type}-${item.id}`}
        >
          <CheckCircle2 className={`w-6 h-6 ${isBooked ? "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "text-white/25"}`} />
        </motion.button>
      </div>

      <div className="flex gap-2 mt-3">
        {item.bookingUrl && (
          <a href={item.bookingUrl} target="_blank" rel="noreferrer" className="flex-1">
            <Button size="sm" className="w-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 h-9 text-xs gap-1.5" data-testid={`booking-url-${item.type}-${item.id}`}>
              <ExternalLink className="w-3.5 h-3.5" />
              صفحة الحجز
            </Button>
          </a>
        )}
        {(item.directionsUrl || item.mapUrl) && (
          <a href={item.directionsUrl || item.mapUrl || ""} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline" className="border-white/15 text-white/60 hover:text-white hover:bg-white/[0.08] h-9 text-xs gap-1">
              <Navigation className="w-3.5 h-3.5" />
            </Button>
          </a>
        )}
        {item.officialWebsite && (
          <a href={item.officialWebsite} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline" className="border-white/15 text-white/60 hover:text-white hover:bg-white/[0.08] h-9 text-xs gap-1">
              <Globe className="w-3.5 h-3.5" />
            </Button>
          </a>
        )}
      </div>
    </motion.div>
  );
}

export default function Bookings() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: restaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });

  const bookingItems: BookingItem[] = [];

  if (days && activities && restaurants) {
    const dayMap = new Map(days.map(d => [d.id, d]));

    activities.filter(a => a.bookingRequired).forEach(a => {
      const day = dayMap.get(a.dayId);
      if (day) {
        bookingItems.push({
          id: a.id, type: "activity", nameAr: a.nameAr,
          dayNumber: day.dayNumber, dateStr: day.dateStr,
          bookingStatus: a.bookingStatus, bookingUrl: a.bookingUrl,
          directionsUrl: a.directionsUrl, mapUrl: a.mapUrl, officialWebsite: a.officialWebsite,
        });
      }
    });

    restaurants.filter(r => r.bookingRequired).forEach(r => {
      const day = dayMap.get(r.dayId);
      if (day) {
        bookingItems.push({
          id: r.id, type: "restaurant", nameAr: r.nameAr,
          dayNumber: day.dayNumber, dateStr: day.dateStr,
          bookingStatus: r.bookingStatus, bookingUrl: r.bookingUrl,
          directionsUrl: r.directionsUrl, mapUrl: r.mapUrl, officialWebsite: r.officialWebsite,
        });
      }
    });
  }

  bookingItems.sort((a, b) => a.dayNumber - b.dayNumber);

  const bookedCount = bookingItems.filter(i => i.bookingStatus === "booked").length;
  const totalCount = bookingItems.length;

  const groupedByDay = bookingItems.reduce<Record<number, BookingItem[]>>((acc, item) => {
    if (!acc[item.dayNumber]) acc[item.dayNumber] = [];
    acc[item.dayNumber].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1923] via-[#131f2e] to-[#0f1923] pb-24" dir="rtl">
      <div className="sticky top-0 z-40 bg-[#0f1923]/90 backdrop-blur-xl border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-amber-400" />
            <h1 className="text-white/90 font-bold">قائمة الحجوزات</h1>
          </div>
          <Badge className="bg-white/[0.08] text-white/70 border-0 text-xs" data-testid="booking-summary">
            {bookedCount}/{totalCount} محجوز
          </Badge>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {totalCount > 0 && (
          <div className="bg-white/[0.06] rounded-xl p-4 border border-white/[0.08]" data-testid="booking-progress">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/70 text-sm">تقدم الحجوزات</span>
              <span className="text-white font-bold">{totalCount > 0 ? Math.round((bookedCount / totalCount) * 100) : 0}%</span>
            </div>
            <div className="h-2 bg-white/[0.08] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-l from-amber-500 to-green-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${totalCount > 0 ? (bookedCount / totalCount) * 100 : 0}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        )}

        {Object.entries(groupedByDay).map(([dayNum, items]) => (
          <div key={dayNum}>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-white/50" />
              <h2 className="text-white/70 font-medium text-sm">يوم {dayNum} — {items[0]?.dateStr}</h2>
            </div>
            <div className="space-y-3">
              {items.map(item => (
                <BookingCard key={`${item.type}-${item.id}`} item={item} />
              ))}
            </div>
          </div>
        ))}

        {totalCount === 0 && (
          <div className="text-center py-16 text-white/40">
            <Ticket className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">لا توجد حجوزات مطلوبة</p>
            <p className="text-sm">جميع الأنشطة والمطاعم لا تتطلب حجز مسبق</p>
          </div>
        )}
      </div>
    </div>
  );
}
