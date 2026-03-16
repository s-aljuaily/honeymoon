import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useMemo, useState } from "react";
import {
  MapPin, Plane, BedDouble, Compass, Coffee, Camera, ShoppingBag,
  Waves, Car, Clock, CalendarDays, ChevronDown, ChevronLeft,
  ExternalLink, Navigation, Heart, Route, Trees, ShipWheel,
  UtensilsCrossed, Sparkles, Sun, Moon, Filter, CheckCircle2,
  AlertCircle, Star, Settings
} from "lucide-react";
import type { Day, Hotel as HotelType, Activity, Restaurant } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";

const heroImages = {
  cover: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1600&q=80",
  capeTown: "https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?auto=format&fit=crop&w=1200&q=80",
  safari: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
  wilderness: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  finale: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
};

const flights = [
  { id: "f1", from: "الرياض", to: "الدوحة", airline: "Qatar Airways", departure: "20 أبريل 2026 • 20:25", arrival: "20 أبريل 2026 • 21:50", airportFrom: "مطار الملك خالد الدولي", airportTo: "مطار حمد الدولي", status: "مؤكد" },
  { id: "f2", from: "الدوحة", to: "كيب تاون", airline: "Qatar Airways", departure: "21 أبريل 2026 • 02:40", arrival: "21 أبريل 2026 • 11:30", airportFrom: "مطار حمد الدولي", airportTo: "مطار كيب تاون الدولي", status: "مؤكد" },
  { id: "f3", from: "كيب تاون", to: "الدوحة", airline: "Qatar Airways", departure: "2 مايو 2026 • 13:00", arrival: "2 مايو 2026 • 23:35", airportFrom: "مطار كيب تاون الدولي", airportTo: "مطار حمد الدولي", status: "مؤكد" },
  { id: "f4", from: "الدوحة", to: "الرياض", airline: "Qatar Airways", departure: "3 مايو 2026 • 02:10", arrival: "3 مايو 2026 • 03:40", airportFrom: "مطار حمد الدولي", airportTo: "مطار الملك خالد الدولي", status: "مؤكد" },
];

const overviewCards = [
  { title: "كيب تاون", body: "مدينة وإطلالات ومطاعم وتمشيات ساحلية أنيقة.", image: heroImages.capeTown },
  { title: "السفاري", body: "غروب وشروق في المحمية بتجربة مختلفة تمامًا.", image: heroImages.safari },
  { title: "Wilderness", body: "هدوء البحر ونعومة الجاردن روت واسترخاء جميل.", image: heroImages.wilderness },
  { title: "الختام", body: "تسوق وتمشية وختام أنيق قبل العودة.", image: heroImages.finale },
];

const iconByCategory: Record<string, typeof MapPin> = {
  Nature: Trees, Activity: Camera, Adventure: Compass, Wildlife: Trees,
  Walk: Waves, Drive: Car, Boat: ShipWheel, Shopping: ShoppingBag,
  Restaurant: UtensilsCrossed, Cafe: Coffee, Safari: Compass,
};

function getDayColor(dayNumber: number) {
  if (dayNumber <= 4) return { bg: "bg-teal-500/15", text: "text-teal-400", border: "border-teal-500/30", label: "كيب تاون" };
  if (dayNumber === 5) return { bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/30", label: "السفاري" };
  if (dayNumber <= 9) return { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/30", label: "جاردن روت" };
  return { bg: "bg-violet-500/15", text: "text-violet-400", border: "border-violet-500/30", label: "كيب تاون" };
}

function cx(...names: (string | false | undefined | null)[]) {
  return names.filter(Boolean).join(" ");
}

function SectionTitle({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-6 md:mb-8">
      {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.32em] text-[#a67c2e]" dir="ltr">{eyebrow}</p>}
      <h2 className="text-2xl font-extrabold text-slate-900 md:text-4xl" data-testid={`section-${eyebrow?.toLowerCase().replace(/\s/g, '-')}`}>{title}</h2>
      {subtitle && <p className="mt-3 max-w-3xl text-sm leading-8 text-slate-600 md:text-base">{subtitle}</p>}
    </div>
  );
}

function ToneBadge({ children, tone = "soft", icon: Icon }: { children: React.ReactNode; tone?: string; icon?: typeof MapPin }) {
  const tones: Record<string, string> = {
    gold: "bg-amber-50 text-amber-900 border-amber-200",
    dark: "bg-slate-900 text-white border-slate-900",
    soft: "bg-stone-100 text-stone-700 border-stone-200",
    blue: "bg-sky-50 text-sky-800 border-sky-200",
    green: "bg-emerald-50 text-emerald-800 border-emerald-200",
    rose: "bg-rose-50 text-rose-800 border-rose-200",
  };
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold", tones[tone] || tones.soft)}>
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

function LinkBtn({ href, children, variant = "primary", icon: Icon, testId }: { href?: string | null; children: React.ReactNode; variant?: string; icon?: typeof MapPin; testId?: string }) {
  if (!href) return null;
  const variants: Record<string, string> = {
    primary: "bg-slate-900 text-white hover:opacity-90",
    secondary: "border border-stone-300 bg-white text-slate-800 hover:bg-stone-50",
    soft: "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
  };
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cx("inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold transition", variants[variant] || variants.primary)} data-testid={testId}>
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </a>
  );
}

function ActionButtons({ map, official, booking, directions }: { map?: string | null; official?: string | null; booking?: string | null; directions?: string | null }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <LinkBtn href={map} variant="primary" icon={MapPin}>الخريطة</LinkBtn>
      <LinkBtn href={directions} variant="secondary" icon={Navigation}>الاتجاهات</LinkBtn>
      <LinkBtn href={official} variant="secondary" icon={ExternalLink}>الموقع</LinkBtn>
      <LinkBtn href={booking} variant="soft" icon={CalendarDays}>الحجز</LinkBtn>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: typeof MapPin }) {
  return (
    <div className="rounded-3xl border border-white/20 bg-white/10 p-4 text-center backdrop-blur-sm">
      <Icon className="mx-auto mb-2 h-5 w-5 text-[#e2c36b]" />
      <p className="text-xs text-white/70">{label}</p>
      <p className="mt-2 text-sm font-bold text-white md:text-base">{value}</p>
    </div>
  );
}

function CountdownBanner() {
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
  const { data: days, isLoading } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { data: allActivities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allRestaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const [activeRegion, setActiveRegion] = useState("الكل");

  const stats = useMemo(() => {
    const totalActivities = allActivities?.length || 0;
    const totalRestaurants = allRestaurants?.length || 0;
    const bookingItems = [
      ...(allActivities?.filter(a => a.bookingRequired) || []),
      ...(allRestaurants?.filter(r => r.bookingRequired) || []),
    ];
    const confirmed = bookingItems.filter(b => b.bookingStatus === "booked").length;
    const pending = bookingItems.filter(b => b.bookingStatus === "pending").length;
    return { totalActivities, totalRestaurants, totalBookings: bookingItems.length, confirmed, pending };
  }, [allActivities, allRestaurants]);

  const hotelMap = useMemo(() => {
    const map = new Map<number, HotelType>();
    hotels?.forEach(h => map.set(h.id, h));
    return map;
  }, [hotels]);

  const dayActivitiesMap = useMemo(() => {
    const map = new Map<number, Activity[]>();
    allActivities?.forEach(a => {
      const list = map.get(a.dayId) || [];
      list.push(a);
      map.set(a.dayId, list);
    });
    return map;
  }, [allActivities]);

  const activityCities = useMemo(() => {
    const cities = new Set<string>();
    allActivities?.forEach(a => {
      const day = days?.find(d => d.id === a.dayId);
      if (day) cities.add(day.cityAr);
    });
    return ["الكل", ...Array.from(cities)];
  }, [allActivities, days]);

  const filteredActivities = useMemo(() => {
    if (!allActivities || !days) return [];
    if (activeRegion === "الكل") return allActivities;
    return allActivities.filter(a => {
      const day = days.find(d => d.id === a.dayId);
      return day?.cityAr === activeRegion;
    });
  }, [allActivities, days, activeRegion]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#13202b]">
        <div className="animate-pulse text-[#e2c36b] text-xl">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] text-slate-900 pb-24">
      <div className="sticky top-0 z-40 border-b border-white/10 bg-[#13202b]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Logo" className="h-8 w-auto invert opacity-80" data-testid="logo-image" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#e2c36b]" dir="ltr">Our First Journey Together</p>
              <p className="text-sm font-semibold text-white">رحلة شهر العسل | سليمان & إسراء</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CountdownBanner />
            <Link href="/admin" className="rounded-full bg-white/10 p-2 text-white/60 hover:bg-white/20 hover:text-white transition" data-testid="link-admin" aria-label="لوحة الإدارة">
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <section id="home" className="relative overflow-hidden bg-[#13202b]" data-testid="hero-section">
        <div className="absolute inset-0">
          <img src={heroImages.cover} alt="South Africa" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#13202b]/85 via-[#13202b]/70 to-[#f7f4ee]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 md:px-6 md:pb-24 md:pt-20">
          <div className="max-w-3xl">
            <p className="mb-3 text-xs uppercase tracking-[0.42em] text-[#e2c36b]" dir="ltr">Luxury Mobile-First Honeymoon Planner</p>
            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl" data-testid="text-trip-title">رحلة شهر العسل</h1>
            <p className="mt-3 text-lg text-white/80" dir="ltr">Our First Journey Together</p>
            <p className="mt-2 text-base text-white/75">سليمان & إسراء • جنوب أفريقيا 2026</p>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-white/85 md:text-base">
              دليل فاخر وعملي وسهل أثناء السفر — يجمع بين الرومانسية والترتيب العملي لرحلة شهر عسل مثالية.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#itinerary" className="rounded-2xl bg-[#e2c36b] px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-[#edd58d]" data-testid="link-start-trip">ابدأ الرحلة</a>
              <a href="#hotels" className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15">الفنادق</a>
              <Link href="/bookings" className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15" data-testid="link-bookings">الحجوزات</Link>
            </div>
          </div>

          <div className="mt-10 grid gap-4 grid-cols-2 md:mt-14 md:grid-cols-4" data-testid="stats-section">
            <StatCard label="المدة" value="20 أبريل → 2 مايو" icon={CalendarDays} />
            <StatCard label="الطابع" value="فاخر • رومانسي" icon={Heart} />
            <StatCard label="التنقل" value="سيارة مستأجرة" icon={Car} />
            <StatCard label="المسار" value="كيب تاون → سفاري → جاردن روت" icon={Route} />
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-10 md:px-6 md:py-14">

        <section className="grid gap-4 grid-cols-2 md:grid-cols-4" data-testid="overview-cards">
          {overviewCards.map((item) => (
            <div key={item.title} className="overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="h-32 md:h-40 overflow-hidden">
                <img src={item.image} alt={item.title} className="h-full w-full object-cover transition duration-700 hover:scale-105" loading="lazy" />
              </div>
              <div className="p-4 md:p-5">
                <p className="mb-1 text-[10px] uppercase tracking-[0.28em] text-[#a67c2e]" dir="ltr">Highlight</p>
                <h3 className="text-base md:text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs md:text-sm leading-7 text-slate-600">{item.body}</p>
              </div>
            </div>
          ))}
        </section>

        <section>
          <SectionTitle eyebrow="Booking Tracker" title="ملخص الحجوزات" subtitle="نظرة سريعة على حالة الحجوزات المطلوبة." />
          <div className="grid gap-4 grid-cols-3">
            <div className="rounded-[24px] border border-stone-200 bg-white p-5 text-center shadow-sm">
              <p className="text-3xl font-bold text-slate-900" data-testid="stat-total-bookings">{stats.totalBookings}</p>
              <p className="mt-1 text-sm text-slate-500">تحتاج حجز</p>
            </div>
            <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 p-5 text-center shadow-sm">
              <p className="text-3xl font-bold text-emerald-700" data-testid="stat-bookings-confirmed">{stats.confirmed}</p>
              <p className="mt-1 text-sm text-emerald-600">تم الحجز</p>
            </div>
            <div className="rounded-[24px] border border-amber-200 bg-amber-50 p-5 text-center shadow-sm">
              <p className="text-3xl font-bold text-amber-700" data-testid="stat-bookings-pending">{stats.pending}</p>
              <p className="mt-1 text-sm text-amber-600">بانتظار الحجز</p>
            </div>
          </div>
        </section>

        <section id="flights">
          <SectionTitle eyebrow="Flight Plan" title="خطة الطيران" subtitle="خط زمني واضح للرحلات المؤكدة مع مواعيد المغادرة والوصول." />
          <div className="grid gap-4 md:grid-cols-2" data-testid="flights-section">
            {flights.map((flight) => (
              <div key={flight.id} className="rounded-[28px] border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <ToneBadge tone="green" icon={CheckCircle2}>{flight.status}</ToneBadge>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500" dir="ltr">{flight.airline}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">من</p>
                    <p className="text-lg font-bold text-slate-900">{flight.from}</p>
                    <p className="text-xs text-slate-600">{flight.departure}</p>
                  </div>
                  <Plane className="h-5 w-5 text-[#a67c2e]" />
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">إلى</p>
                    <p className="text-lg font-bold text-slate-900">{flight.to}</p>
                    <p className="text-xs text-slate-600">{flight.arrival}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl bg-stone-50 p-3 text-xs leading-7 text-slate-600">
                  {flight.airportFrom} → {flight.airportTo}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="hotels">
          <SectionTitle eyebrow="Stay Plan" title="خطة السكن" subtitle="الفنادق الأساسية مع التواريخ والخرائط وروابط الحجز." />

          <div className="mb-8 overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-sm" data-testid="hotels-table">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50">
                    <th className="px-5 py-3 text-right font-semibold text-slate-700">الفندق</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700">المنطقة</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700">من</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700">إلى</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700">الليالي</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700">روابط</th>
                  </tr>
                </thead>
                <tbody>
                  {hotels?.map((hotel) => (
                    <tr key={`table-${hotel.id}`} className="border-b border-stone-100 last:border-0 hover:bg-stone-50/50" data-testid={`hotel-row-${hotel.id}`}>
                      <td className="px-5 py-3 font-bold text-slate-900" dir="ltr">{hotel.name}</td>
                      <td className="px-5 py-3 text-slate-600">{hotel.cityAr}</td>
                      <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{hotel.stayStart || "-"}</td>
                      <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{hotel.stayEnd || "-"}</td>
                      <td className="px-5 py-3 text-center">
                        {hotel.nights ? <ToneBadge tone="blue" icon={Moon}>{hotel.nights}</ToneBadge> : "-"}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <LinkBtn href={hotel.mapUrl} variant="primary" icon={MapPin}>خريطة</LinkBtn>
                          <LinkBtn href={hotel.directionsUrl} variant="secondary" icon={Navigation}>اتجاهات</LinkBtn>
                          <LinkBtn href={hotel.officialWebsite} variant="secondary" icon={ExternalLink}>موقع</LinkBtn>
                          <LinkBtn href={hotel.bookingUrl} variant="soft" icon={CalendarDays}>حجز</LinkBtn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4" data-testid="hotels-section">
            {hotels?.map((hotel) => (
              <div key={hotel.id} className="overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="h-44 w-full overflow-hidden">
                  <img
                    src={hotel.imageUrl || heroImages.cover}
                    alt={hotel.name}
                    className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <ToneBadge tone="gold" icon={Star}>{hotel.cityAr}</ToneBadge>
                    {hotel.nights && <ToneBadge tone="blue" icon={Moon}>{hotel.nights} ليالٍ</ToneBadge>}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900" dir="ltr" data-testid={`hotel-name-${hotel.id}`}>{hotel.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{hotel.notes || hotel.description}</p>
                  {hotel.stayStart && hotel.stayEnd && (
                    <p className="mt-2 text-xs font-medium text-slate-500">{hotel.stayStart} → {hotel.stayEnd}</p>
                  )}
                  <ActionButtons
                    map={hotel.mapUrl}
                    official={hotel.officialWebsite}
                    booking={hotel.bookingUrl}
                    directions={hotel.directionsUrl}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="itinerary">
          <SectionTitle eyebrow="Daily Itinerary" title="البرنامج اليومي" subtitle="استعراض الأيام مع الأنشطة وحالة الحجز لكل يوم." />
          <div className="space-y-4" data-testid="days-table">
            {days?.map((day) => {
              const hotel = day.hotelId ? hotelMap.get(day.hotelId) : undefined;
              const dayActs = dayActivitiesMap.get(day.id) || [];
              const color = getDayColor(day.dayNumber);
              const bookingNeeded = dayActs.filter(a => a.bookingRequired);

              return (
                <details key={day.id} className="group overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-sm open:border-amber-300 open:shadow-lg" data-testid={`day-row-${day.dayNumber}`}>
                  <summary className="cursor-pointer list-none p-4 md:p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cx("flex h-10 w-10 items-center justify-center rounded-2xl font-bold text-sm", color.bg, color.text)}>
                          {day.dayNumber}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">{day.themeAr}</h3>
                            <ToneBadge tone="soft">{day.dateStr}</ToneBadge>
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{day.cityAr}</span>
                            {hotel && <span className="flex items-center gap-1"><BedDouble className="h-3 w-3" />{hotel.nameAr}</span>}
                            <span className="flex items-center gap-1"><Compass className="h-3 w-3" />{dayActs.length} نشاط</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {bookingNeeded.length > 0 && (
                          <ToneBadge tone="gold" icon={CalendarDays}>{bookingNeeded.length} تحتاج حجز</ToneBadge>
                        )}
                        <ChevronDown className="h-5 w-5 text-slate-400 transition group-open:rotate-180" />
                      </div>
                    </div>
                  </summary>
                  <div className="border-t border-stone-100 px-4 pb-5 pt-4 md:px-5">
                    {dayActs.length === 0 ? (
                      <p className="text-sm text-slate-400">لا توجد أنشطة مضافة لهذا اليوم.</p>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-2">
                        {dayActs.map((act) => (
                          <div key={act.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex flex-wrap gap-1.5">
                                {act.bookingRequired ? (
                                  <ToneBadge tone="gold" icon={CalendarDays}>يتطلب حجز</ToneBadge>
                                ) : (
                                  <ToneBadge tone="green" icon={CheckCircle2}>مرن</ToneBadge>
                                )}
                                {act.bookingRequired && act.bookingStatus === "booked" && (
                                  <ToneBadge tone="green" icon={CheckCircle2}>تم الحجز</ToneBadge>
                                )}
                                {act.bookingRequired && act.bookingStatus === "pending" && (
                                  <ToneBadge tone="blue" icon={AlertCircle}>بانتظار</ToneBadge>
                                )}
                              </div>
                              {act.time && <span className="text-xs text-slate-400 whitespace-nowrap">{act.time}</span>}
                            </div>
                            <h4 className="text-sm font-bold text-slate-900" dir="ltr">{act.name}</h4>
                            <p className="text-xs text-slate-600 mt-1">{act.nameAr}</p>
                            {act.duration && <p className="text-xs text-slate-400 mt-1">المدة: {act.duration}</p>}
                            <ActionButtons
                              map={act.mapUrl}
                              official={act.officialWebsite}
                              booking={act.bookingUrl}
                              directions={act.directionsUrl}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        <section id="activities">
          <SectionTitle eyebrow="Activities" title="الأنشطة" subtitle="عرض مبسط وواضح للأنشطة مع فلترة حسب المنطقة وروابط سريعة." />
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-slate-700">
              <Filter className="h-4 w-4" /> فلترة المنطقة
            </div>
            {activityCities.map((region) => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={cx(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition",
                  activeRegion === region ? "border-slate-900 bg-slate-900 text-white" : "border-stone-300 bg-white text-slate-700 hover:bg-stone-50"
                )}
                data-testid={`filter-region-${region}`}
              >
                {region}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="activities-section">
            {filteredActivities.map((act) => {
              const Icon = iconByCategory[act.category || ""] || Compass;
              return (
                <div key={act.id} className="rounded-[24px] border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {act.bookingRequired ? (
                        <ToneBadge tone="gold" icon={CalendarDays}>يتطلب حجز</ToneBadge>
                      ) : (
                        <ToneBadge tone="green" icon={CheckCircle2}>مرن</ToneBadge>
                      )}
                      {act.priority === "high" && <ToneBadge tone="rose" icon={Heart}>مناسب لشهر العسل</ToneBadge>}
                    </div>
                    <div className="rounded-2xl bg-stone-100 p-2">
                      <Icon className="h-4 w-4 text-slate-700" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900" dir="ltr" data-testid={`activity-name-${act.id}`}>{act.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{act.nameAr}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {act.duration && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />المدة: {act.duration}</span>}
                    {act.time && <ToneBadge tone="soft" icon={Sun}>أفضل وقت: {act.time}</ToneBadge>}
                  </div>
                  <ActionButtons
                    map={act.mapUrl}
                    official={act.officialWebsite}
                    booking={act.bookingUrl}
                    directions={act.directionsUrl}
                  />
                </div>
              );
            })}
          </div>
        </section>

        <section id="restaurants">
          <SectionTitle eyebrow="Restaurants" title="المطاعم والمقاهي" subtitle="خيارات موزعة على المسار مع إبراز الأماكن الأنسب للأجواء الرومانسية." />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" data-testid="restaurants-section">
            {allRestaurants?.map((rest) => (
              <div key={rest.id} className="rounded-[24px] border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {rest.bookingRequired ? (
                    <ToneBadge tone="gold" icon={CalendarDays}>يتطلب حجز</ToneBadge>
                  ) : (
                    <ToneBadge tone="green" icon={CheckCircle2}>مرن</ToneBadge>
                  )}
                  {rest.typeAr && <ToneBadge tone="soft" icon={UtensilsCrossed}>{rest.typeAr}</ToneBadge>}
                </div>
                <h3 className="text-base font-bold text-slate-900" dir="ltr" data-testid={`restaurant-name-${rest.id}`}>{rest.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{rest.nameAr}</p>
                <ActionButtons
                  map={rest.mapUrl}
                  official={rest.officialWebsite}
                  booking={rest.bookingUrl}
                  directions={rest.directionsUrl}
                />
              </div>
            ))}
          </div>
        </section>

        <section id="links">
          <SectionTitle eyebrow="Useful Links" title="الروابط المفيدة" subtitle="مجموعة مركزة من روابط الفنادق والأنشطة الأساسية لفتحها بسرعة أثناء الرحلة." />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="quick-links-section">
            {hotels?.map((hotel) => (
              <div key={`link-h-${hotel.id}`} className="rounded-[24px] border border-stone-200 bg-white p-5 shadow-sm">
                <ToneBadge tone="gold" icon={BedDouble}>الفنادق</ToneBadge>
                <h3 className="mt-3 text-base font-bold text-slate-900" dir="ltr">{hotel.name}</h3>
                <ActionButtons map={hotel.mapUrl} official={hotel.officialWebsite} booking={hotel.bookingUrl} directions={hotel.directionsUrl} />
              </div>
            ))}
            {allActivities?.filter(a => a.bookingRequired && a.bookingUrl).slice(0, 8).map((act) => (
              <div key={`link-a-${act.id}`} className="rounded-[24px] border border-stone-200 bg-white p-5 shadow-sm">
                <ToneBadge tone="soft" icon={Compass}>الأنشطة</ToneBadge>
                <h3 className="mt-3 text-base font-bold text-slate-900" dir="ltr">{act.name}</h3>
                <ActionButtons map={act.mapUrl} official={act.officialWebsite} booking={act.bookingUrl} directions={act.directionsUrl} />
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-[36px] bg-[#13202b] px-6 py-12 text-white md:px-10" data-testid="closing-section">
          <p className="text-xs uppercase tracking-[0.35em] text-[#e2c36b]" dir="ltr">Final Note</p>
          <h2 className="mt-3 text-3xl font-bold md:text-5xl">ختام الرحلة الأولى معًا</h2>
          <p className="mt-5 max-w-3xl text-sm leading-8 text-white/80 md:text-base">
            دليلكم الشامل لرحلة شهر العسل — من الطيران إلى الفنادق إلى الأنشطة اليومية. كل شيء منظم ومرتب ليكون السفر سلسًا ومريحًا.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#home" className="rounded-2xl bg-[#e2c36b] px-5 py-3 text-sm font-bold text-slate-950">العودة للبداية</a>
            <Link href="/bookings" className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white" data-testid="link-bookings-footer">متابعة الحجوزات</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
