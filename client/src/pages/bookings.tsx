import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Ticket, CheckCircle2, ExternalLink, Calendar, Globe, Navigation,
  Clock, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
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

const statusConfig: Record<string, { label: string; color: string; dotColor: string }> = {
  none: { label: "لم يُحجز", color: "text-red-400", dotColor: "bg-red-500" },
  pending: { label: "انتظار", color: "text-amber-400", dotColor: "bg-amber-500" },
  booked: { label: "تم الحجز", color: "text-green-400", dotColor: "bg-green-500" },
};

function StatusCell({ item }: { item: BookingItem }) {
  const currentStatus = item.bookingStatus || "none";
  const config = statusConfig[currentStatus] || statusConfig.none;

  const updateStatus = useMutation({
    mutationFn: async (newStatus: string) => {
      const endpoint = item.type === "activity" ? `/api/activities/${item.id}` : `/api/restaurants/${item.id}`;
      await apiRequest("PATCH", endpoint, { bookingStatus: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
  });

  return (
    <Select
      value={currentStatus}
      onValueChange={(val) => updateStatus.mutate(val)}
      disabled={updateStatus.isPending}
    >
      <SelectTrigger
        className={`h-8 text-xs border-white/15 bg-white/[0.06] w-[130px] ${config.color}`}
        data-testid={`booking-status-${item.type}-${item.id}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">لم يُحجز</SelectItem>
        <SelectItem value="pending">انتظار</SelectItem>
        <SelectItem value="booked">تم الحجز</SelectItem>
      </SelectContent>
    </Select>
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
  const pendingCount = bookingItems.filter(i => i.bookingStatus === "pending").length;
  const notBookedCount = bookingItems.filter(i => !i.bookingStatus || i.bookingStatus === "none").length;
  const totalCount = bookingItems.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1923] via-[#131f2e] to-[#0f1923] pb-24" dir="rtl">
      <div className="sticky top-0 z-40 bg-[#0f1923]/90 backdrop-blur-xl border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-amber-400" />
            <h1 className="text-white/90 font-bold" data-testid="text-bookings-title">قائمة الحجوزات</h1>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {totalCount > 0 && (
          <div className="grid grid-cols-3 gap-3" data-testid="booking-summary">
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="text-green-400 font-bold text-xl" data-testid="stat-booked-count">{bookedCount}</span>
              </div>
              <span className="text-green-300/70 text-xs">مؤكد</span>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-amber-400 font-bold text-xl" data-testid="stat-pending-count">{pendingCount}</span>
              </div>
              <span className="text-amber-300/70 text-xs">انتظار</span>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <span className="text-red-400 font-bold text-xl" data-testid="stat-notbooked-count">{notBookedCount}</span>
              </div>
              <span className="text-red-300/70 text-xs">لم يُحجز</span>
            </div>
          </div>
        )}

        {totalCount > 0 && (
          <div className="bg-white/[0.06] rounded-xl p-4 border border-white/[0.08]" data-testid="booking-progress">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/70 text-sm">تقدم الحجوزات</span>
              <span className="text-white font-bold">{totalCount > 0 ? Math.round((bookedCount / totalCount) * 100) : 0}%</span>
            </div>
            <div className="h-2 bg-white/[0.08] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-green-500 to-[#14b8a6] rounded-full transition-all"
                style={{ width: `${totalCount > 0 ? (bookedCount / totalCount) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}

        {totalCount > 0 && (
          <div className="rounded-xl border border-white/[0.08] overflow-hidden" data-testid="bookings-table">
            <Table>
              <TableHeader>
                <TableRow className="bg-white/[0.04] border-white/[0.08]">
                  <TableHead className="text-right text-white/60 text-xs w-14">اليوم</TableHead>
                  <TableHead className="text-right text-white/60 text-xs w-28">التاريخ</TableHead>
                  <TableHead className="text-right text-white/60 text-xs">الاسم</TableHead>
                  <TableHead className="text-right text-white/60 text-xs w-20">النوع</TableHead>
                  <TableHead className="text-right text-white/60 text-xs w-36">الحالة</TableHead>
                  <TableHead className="text-right text-white/60 text-xs w-24">روابط</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookingItems.map((item) => {
                  const currentStatus = item.bookingStatus || "none";
                  const dotColor = statusConfig[currentStatus]?.dotColor || "bg-red-500";
                  const mapsLink = item.directionsUrl || item.mapUrl;

                  return (
                    <TableRow
                      key={`${item.type}-${item.id}`}
                      className="border-white/[0.06] hover:bg-white/[0.04]"
                      data-testid={`booking-row-${item.type}-${item.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <div className={`w-2 h-2 rounded-full ${dotColor}`} />
                          <span className="text-white/80 text-sm font-medium">{item.dayNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-white/50 text-xs">{item.dateStr}</TableCell>
                      <TableCell>
                        <span className="text-white/90 text-sm font-medium" data-testid={`text-booking-name-${item.type}-${item.id}`}>
                          {item.nameAr}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-[10px] ${item.type === "activity" ? "bg-teal-500/20 text-teal-300" : "bg-amber-500/20 text-amber-300"}`}
                        >
                          {item.type === "activity" ? "فعالية" : "مطعم"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusCell item={item} />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {item.bookingUrl && (
                            <a href={item.bookingUrl} target="_blank" rel="noreferrer">
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-[#14b8a6] hover:text-[#14b8a6] hover:bg-[#14b8a6]/10" data-testid={`booking-url-${item.type}-${item.id}`}>
                                <Ticket className="w-3.5 h-3.5" />
                              </Button>
                            </a>
                          )}
                          {item.officialWebsite && (
                            <a href={item.officialWebsite} target="_blank" rel="noreferrer">
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-white/50 hover:text-white hover:bg-white/[0.08]" data-testid={`booking-website-${item.type}-${item.id}`}>
                                <Globe className="w-3.5 h-3.5" />
                              </Button>
                            </a>
                          )}
                          {mapsLink && (
                            <a href={mapsLink} target="_blank" rel="noreferrer">
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-white/50 hover:text-white hover:bg-white/[0.08]">
                                <Navigation className="w-3.5 h-3.5" />
                              </Button>
                            </a>
                          )}
                          {!item.bookingUrl && !item.officialWebsite && !mapsLink && (
                            <span className="text-white/30 text-xs" data-testid={`no-link-${item.type}-${item.id}`}>لا يوجد رابط</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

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
