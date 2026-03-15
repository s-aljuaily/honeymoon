import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Calendar, MapPin, Compass, Hotel as HotelIcon, Utensils,
  CheckCircle2, Clock, ChevronLeft, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import type { Day, Hotel as HotelType, Activity, Restaurant } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";
import { useMemo } from "react";

function CountdownTimer() {
  const targetDate = new Date("2026-04-20T00:00:00");
  const now = new Date();
  const diff = targetDate.getTime() - now.getTime();
  const daysLeft = diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;

  if (daysLeft <= 0) return null;

  return (
    <div className="flex items-center gap-2 text-sm text-white/80" data-testid="countdown-timer">
      <Clock className="w-4 h-4" />
      <span>باقي {daysLeft} يوم على الرحلة</span>
    </div>
  );
}

export default function Home() {
  const { data: days, isLoading: daysLoading } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });

  const stats = useMemo(() => {
    const totalActivities = allActivities?.length || 0;
    const totalRestaurants = allRestaurants?.length || 0;
    const completedActivities = allActivities?.filter(a => a.completed).length || 0;
    const completedRestaurants = allRestaurants?.filter(r => r.completed).length || 0;
    const totalBookings = [
      ...(allActivities?.filter(a => a.bookingRequired) || []),
      ...(allRestaurants?.filter(r => r.bookingRequired) || []),
    ];
    const confirmedBookings = totalBookings.filter(b => b.bookingStatus === "booked").length;
    const pendingBookings = totalBookings.filter(b => b.bookingStatus === "pending").length;

    return {
      totalActivities,
      totalRestaurants,
      completedActivities,
      completedRestaurants,
      totalItems: totalActivities + totalRestaurants,
      completedItems: completedActivities + completedRestaurants,
      confirmedBookings,
      pendingBookings,
      totalBookings: totalBookings.length,
    };
  }, [allActivities, allRestaurants]);

  const hotelMap = useMemo(() => {
    const map = new Map<number, HotelType>();
    hotels?.forEach(h => map.set(h.id, h));
    return map;
  }, [hotels]);

  const dayActivitiesCount = useMemo(() => {
    const map = new Map<number, number>();
    allActivities?.forEach(a => {
      map.set(a.dayId, (map.get(a.dayId) || 0) + 1);
    });
    return map;
  }, [allActivities]);

  const dayCompletedCount = useMemo(() => {
    const map = new Map<number, { completed: number; total: number }>();
    allActivities?.forEach(a => {
      const prev = map.get(a.dayId) || { completed: 0, total: 0 };
      map.set(a.dayId, { completed: prev.completed + (a.completed ? 1 : 0), total: prev.total + 1 });
    });
    allRestaurants?.forEach(r => {
      const prev = map.get(r.dayId) || { completed: 0, total: 0 };
      map.set(r.dayId, { completed: prev.completed + (r.completed ? 1 : 0), total: prev.total + 1 });
    });
    return map;
  }, [allActivities, allRestaurants]);

  const getDayStatus = (day: Day) => {
    const counts = dayCompletedCount.get(day.id);
    if (!counts || counts.total === 0) return "planned";
    if (counts.completed === counts.total) return "completed";
    if (counts.completed > 0) return "in-progress";
    return "planned";
  };

  const progressPercent = stats.totalItems > 0
    ? Math.round((stats.completedItems / stats.totalItems) * 100)
    : 0;

  if (daysLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0f1923] to-[#152030]">
        <div className="animate-pulse text-[#14b8a6] text-xl">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1923] via-[#131f2e] to-[#0f1923] pb-24" dir="rtl">
      <div className="bg-gradient-to-l from-[#14b8a6] to-[#0d7377] px-4 py-8 md:py-12" data-testid="hero-section">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <img src={logoImg} alt="Logo" className="h-10 md:h-14 w-auto invert opacity-80" data-testid="logo-image" />
            <CountdownTimer />
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-white mb-2" data-testid="text-trip-title">
            شهر عسل في جنوب أفريقيا
          </h1>
          <p className="text-white/70 text-sm md:text-base mb-1">20 أبريل — 2 مايو 2026</p>
          <div className="flex items-center gap-4 mt-4 flex-wrap text-white/80 text-sm">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {days?.length || 12} يوم
            </span>
            <span className="flex items-center gap-1.5">
              <HotelIcon className="w-4 h-4" />
              {hotels?.length || 4} فنادق
            </span>
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              {stats.totalActivities} فعالية
            </span>
            <span className="flex items-center gap-1.5">
              <Utensils className="w-4 h-4" />
              {stats.totalRestaurants} مطعم
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6" data-testid="stats-section">
          <Card className="bg-white/[0.08] border-white/[0.1]">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-400" data-testid="stat-completed">{stats.completedItems}</div>
              <div className="text-white/60 text-xs mt-1">مكتمل من {stats.totalItems}</div>
              <div className="h-1.5 bg-white/[0.1] rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/[0.08] border-white/[0.1]">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-400" data-testid="stat-bookings-confirmed">{stats.confirmedBookings}</div>
              <div className="text-white/60 text-xs mt-1">حجز مؤكد</div>
            </CardContent>
          </Card>
          <Card className="bg-white/[0.08] border-white/[0.1]">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-amber-400" data-testid="stat-bookings-pending">{stats.pendingBookings}</div>
              <div className="text-white/60 text-xs mt-1">حجز معلق</div>
            </CardContent>
          </Card>
          <Card className="bg-white/[0.08] border-white/[0.1]">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-[#14b8a6]" data-testid="stat-progress">{progressPercent}%</div>
              <div className="text-white/60 text-xs mt-1">تقدم الرحلة</div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-white/90 font-bold text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#14b8a6]" />
            جدول الأيام
          </h2>
          <Link href="/admin">
            <Button variant="outline" size="sm" className="border-white/15 text-white/60 hover:text-white hover:bg-white/[0.08] text-xs" data-testid="link-admin">
              لوحة الإدارة
            </Button>
          </Link>
        </div>

        <div className="rounded-xl border border-white/[0.08] overflow-hidden" data-testid="days-table">
          <Table>
            <TableHeader>
              <TableRow className="bg-white/[0.04] border-white/[0.08]">
                <TableHead className="text-right text-white/60 text-xs w-12">#</TableHead>
                <TableHead className="text-right text-white/60 text-xs w-28">التاريخ</TableHead>
                <TableHead className="text-right text-white/60 text-xs">المدينة</TableHead>
                <TableHead className="text-right text-white/60 text-xs hidden md:table-cell">الفندق</TableHead>
                <TableHead className="text-right text-white/60 text-xs hidden md:table-cell">الثيم</TableHead>
                <TableHead className="text-right text-white/60 text-xs w-16">الأنشطة</TableHead>
                <TableHead className="text-right text-white/60 text-xs w-20">الحالة</TableHead>
                <TableHead className="text-right text-white/60 text-xs w-14"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days?.map((day) => {
                const hotel = day.hotelId ? hotelMap.get(day.hotelId) : undefined;
                const actCount = dayActivitiesCount.get(day.id) || 0;
                const counts = dayCompletedCount.get(day.id);
                const status = getDayStatus(day);

                return (
                  <TableRow
                    key={day.id}
                    className="border-white/[0.06] hover:bg-white/[0.04] cursor-pointer"
                    data-testid={`day-row-${day.dayNumber}`}
                  >
                    <TableCell>
                      <span className="text-[#14b8a6] font-bold">{day.dayNumber}</span>
                    </TableCell>
                    <TableCell className="text-white/60 text-xs">{day.dateStr}</TableCell>
                    <TableCell className="text-white/90 text-sm font-medium">{day.cityAr}</TableCell>
                    <TableCell className="text-white/50 text-xs hidden md:table-cell">{hotel?.nameAr || "-"}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="secondary" className="text-[9px] bg-white/[0.08] text-white/50 border-0" data-testid={`theme-day-${day.dayNumber}`}>
                        {day.themeAr}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-white/60 text-xs text-center">{actCount}</TableCell>
                    <TableCell>
                      {status === "completed" && (
                        <Badge className="bg-green-500/20 text-green-300 border-0 text-[10px]" data-testid={`status-day-${day.dayNumber}`}>
                          مكتمل
                        </Badge>
                      )}
                      {status === "in-progress" && (
                        <Badge className="bg-amber-500/20 text-amber-300 border-0 text-[10px]" data-testid={`status-day-${day.dayNumber}`}>
                          {counts?.completed}/{counts?.total}
                        </Badge>
                      )}
                      {status === "planned" && (
                        <Badge className="bg-white/[0.08] text-white/40 border-0 text-[10px]" data-testid={`status-day-${day.dayNumber}`}>
                          مخطط
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link href={`/day/${day.dayNumber}`}>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-white/40 hover:text-white" data-testid={`button-go-day-${day.dayNumber}`}>
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
