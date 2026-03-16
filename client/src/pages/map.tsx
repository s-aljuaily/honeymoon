import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState, useMemo, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin, ExternalLink, Navigation, BedDouble, Ticket, Globe, Utensils,
  Database, Plus, X, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Day, Hotel, Activity, Restaurant, Place } from "@shared/schema";

function createTypeIcon(color: string, symbol: string) {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      width: 30px; height: 30px; border-radius: 50%; background: ${color};
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; color: white;
    ">${symbol}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -18],
  });
}

const hotelIcon = createTypeIcon("#f59e0b", "🏨");
const activityIcon = createTypeIcon("#0ea5e9", "📍");
const restaurantIcon = createTypeIcon("#e11d48", "🍽");
const dbIcon = createTypeIcon("#8b5cf6", "🗂");

function getDayColor(dayNumber: number) {
  if (dayNumber <= 0) return "bg-rose-100 text-rose-700";
  if (dayNumber <= 4) return "bg-sky-100 text-sky-700";
  if (dayNumber === 5) return "bg-amber-100 text-amber-700";
  if (dayNumber <= 9) return "bg-emerald-100 text-emerald-700";
  return "bg-violet-100 text-violet-700";
}

interface MarkerData {
  id: string;
  lat: number;
  lng: number;
  name: string;
  nameAr: string;
  type: "hotel" | "activity" | "restaurant" | "place";
  dayNumber?: number;
  dateStr?: string;
  category?: string | null;
  mapUrl?: string | null;
  bookingUrl?: string | null;
  officialWebsite?: string | null;
  icon: L.DivIcon;
  placeId?: number;
}

const coordsDb: Record<string, [number, number]> = {
  "camps bay beach": [-33.9510, 18.3770],
  "camps bay": [-33.9510, 18.3770],
  "table mountain": [-33.9575, 18.4030],
  "kirstenbosch": [-33.9880, 18.4320],
  "waterfront": [-33.9036, 18.4215],
  "v&a waterfront": [-33.9036, 18.4215],
  "sea point": [-33.9160, 18.3810],
  "sport helicopters": [-33.9045, 18.4195],
  "gold restaurant": [-33.9205, 18.4095],
  "boulders": [-34.1975, 18.4510],
  "cape point": [-34.3568, 18.4974],
  "cape of good hope": [-34.3568, 18.4974],
  "chapman": [-34.0840, 18.3580],
  "atlantis dunes": [-33.6685, 18.4580],
  "cool runnings": [-33.8815, 18.4975],
  "botlierskop": [-34.0206, 22.1122],
  "mossel bay": [-34.1831, 22.1461],
  "dolphin point": [-33.9930, 22.5810],
  "salinas": [-33.9960, 22.5840],
  "wild oats": [-33.8690, 22.8030],
  "knysna lagoon": [-34.0410, 23.0465],
  "knysna heads": [-34.0770, 23.0625],
  "knysna waterfront": [-34.0375, 23.0435],
  "knysna": [-34.0375, 23.0435],
  "monkeyland": [-33.9195, 23.4600],
  "birds of eden": [-33.9210, 23.4650],
  "bloukrans": [-33.9700, 23.6435],
  "tsitsikamma": [-33.9640, 23.6350],
  "wilderness beach": [-33.9990, 22.5750],
  "wilderness": [-33.9990, 22.5750],
  "kaaimans": [-33.9910, 22.5720],
  "views boutique": [-33.9980, 22.5785],
  "the girls": [-33.9970, 22.5800],
  "hermanus": [-34.4200, 19.2350],
  "southern right": [-34.4190, 19.2370],
  "bientang": [-34.4170, 19.2340],
  "cliff path": [-34.4160, 19.2420],
  "cliff walk": [-34.4160, 19.2420],
  "canal walk": [-33.8930, 18.5110],
  "mojo market": [-33.9175, 18.3835],
  "greenmarket": [-33.9210, 18.4230],
  "old biscuit mill": [-33.9290, 18.4510],
  "paranga": [-33.9498, 18.3775],
  "codfather": [-33.9505, 18.3785],
  "mantra": [-33.9512, 18.3790],
  "lion's eye": [-33.9530, 18.3851],
  "living hotel": [-33.9530, 18.3851],
  "rockefeller": [-33.9140, 18.4180],
  "newmark": [-33.9140, 18.4180],
  "plettenberg": [-34.0580, 23.3720],
  "sedgefield": [-33.8690, 22.8030],
  "souq": [-33.9210, 18.4230],
};

function findCoords(name: string): [number, number] | null {
  const lower = name.toLowerCase();
  for (const [key, coords] of Object.entries(coordsDb)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

const restaurantCategories = ["عشاء", "غداء", "كوفي", "سوق/مطاعم"];
const activityCategories = ["هليكوبتر", "فعالية رئيسية", "بطاريق", "Bungy", "Zipline", "Kayaking", "Toboggan", "محمية/سفاري", "قارب", "دبابات/رمال"];
const shoppingCategories = ["تسوق", "سوق", "سوق شعبي", "سوق/كوفي", "تمشية/تسوق"];
const natureCategories = ["شاطئ", "إطلالة", "طريق ساحلي", "حديقة", "حدائق", "طبيعة/إطلالة", "تمشية", "مدينة"];

function getPlaceGroup(category: string | null | undefined): string {
  if (!category) return "أخرى";
  if (restaurantCategories.includes(category)) return "المطاعم";
  if (activityCategories.includes(category)) return "الأنشطة";
  if (shoppingCategories.includes(category)) return "التسوق";
  if (natureCategories.includes(category)) return "الطبيعة";
  return "أخرى";
}

const dbSubFilters = [
  { key: "all", label: "الكل" },
  { key: "المطاعم", label: "المطاعم" },
  { key: "الأنشطة", label: "الأنشطة" },
  { key: "التسوق", label: "التسوق" },
  { key: "الطبيعة", label: "الطبيعة" },
];

function FitBounds({ markers }: { markers: MarkerData[] }) {
  const map = useMap();
  const boundsKey = markers.map(m => `${m.lat},${m.lng}`).join("|");
  useEffect(() => {
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [boundsKey]);
  return null;
}

function AddToDayDialog({ place, days, onClose }: { place: Place; days: Day[]; onClose: () => void }) {
  const { toast } = useToast();
  const availableDays = days.filter(d => d.dayNumber > 0).sort((a, b) => a.sortOrder - b.sortOrder);
  const [selectedDayId, setSelectedDayId] = useState<number | "">(availableDays[0]?.id ?? "");
  const [time, setTime] = useState("");
  const [addType, setAddType] = useState<"activity" | "restaurant">(
    restaurantCategories.includes(place.category || "") ? "restaurant" : "activity"
  );
  const [showSuccess, setShowSuccess] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }; }, []);

  const addMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const url = addType === "activity" ? "/api/activities" : "/api/restaurants";
      await apiRequest("POST", url, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/days"] });
      setShowSuccess(true);
      timeoutRef.current = setTimeout(() => { onClose(); }, 1200);
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const handleAdd = () => {
    if (!selectedDayId) return;
    if (addType === "activity") {
      addMutation.mutate({
        dayId: selectedDayId,
        name: place.name,
        nameAr: place.nameAr,
        category: place.category || "",
        mapUrl: place.googleMapsUrl || "",
        directionsUrl: place.directionsUrl || "",
        officialWebsite: place.officialWebsite || "",
        bookingUrl: place.bookingUrl || "",
        bookingRequired: place.bookingRequired || false,
        time: time || null,
        duration: place.duration || "",
        notes: place.notesAr || "",
        sortOrder: 99,
        priority: "medium",
      });
    } else {
      addMutation.mutate({
        dayId: selectedDayId,
        name: place.name,
        nameAr: place.nameAr,
        type: place.category || "",
        typeAr: place.category || "",
        mapUrl: place.googleMapsUrl || "",
        directionsUrl: place.directionsUrl || "",
        officialWebsite: place.officialWebsite || "",
        bookingUrl: place.bookingUrl || "",
        bookingRequired: place.bookingRequired || false,
        notes: place.notesAr || "",
        sortOrder: 99,
      });
    }
  };

  const selectedDay = availableDays.find(d => d.id === selectedDayId);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" dir="rtl" onClick={(e) => e.stopPropagation()} data-testid="add-to-day-dialog">
        {showSuccess ? (
          <div className="p-8 flex flex-col items-center gap-3 animate-in fade-in" data-testid="add-success">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="text-base font-bold text-green-800">تمت الإضافة ✓</p>
            <p className="text-xs text-slate-500">{place.nameAr} → يوم {selectedDay?.dayNumber}</p>
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800">إضافة للبرنامج</h3>
              <button onClick={onClose} className="p-1 hover:bg-stone-100 rounded-lg" data-testid="close-add-dialog">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="bg-violet-50 rounded-xl p-3">
                <p className="font-semibold text-sm text-violet-900">{place.nameAr}</p>
                <p className="text-[11px] text-violet-600" dir="ltr">{place.name}</p>
                {place.category && <span className="inline-block text-[10px] bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full mt-1">{place.category}</span>}
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">اختر اليوم</label>
                <select
                  value={selectedDayId}
                  onChange={(e) => setSelectedDayId(Number(e.target.value))}
                  className="w-full text-xs border border-stone-200 rounded-lg px-3 py-2 bg-white"
                  data-testid="select-day"
                >
                  {availableDays.map(d => (
                    <option key={d.id} value={d.id}>يوم {d.dayNumber} — {d.titleAr} ({d.dateStr})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">الوقت (اختياري)</label>
                <Input placeholder="10:00 صباحاً" value={time} onChange={(e) => setTime(e.target.value)} className="text-xs" data-testid="input-time" />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">نوع الإضافة</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAddType("activity")}
                    className={`flex-1 text-xs py-2 rounded-lg font-medium transition ${addType === "activity" ? "bg-sky-100 text-sky-700 border border-sky-200" : "bg-stone-50 text-slate-500 border border-stone-200"}`}
                    data-testid="type-activity"
                  >
                    📍 نشاط
                  </button>
                  <button
                    onClick={() => setAddType("restaurant")}
                    className={`flex-1 text-xs py-2 rounded-lg font-medium transition ${addType === "restaurant" ? "bg-rose-100 text-rose-700 border border-rose-200" : "bg-stone-50 text-slate-500 border border-stone-200"}`}
                    data-testid="type-restaurant"
                  >
                    🍽 مطعم
                  </button>
                </div>
              </div>

              <Button
                className="w-full text-sm"
                disabled={!selectedDayId || addMutation.isPending}
                onClick={handleAdd}
                data-testid="button-add-to-day"
              >
                <Plus className="w-4 h-4 ml-1" />
                {addMutation.isPending ? "جاري الإضافة..." : "أضف"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type FilterType = "all" | "hotels" | "activities" | "restaurants" | "database";

export default function MapPage() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<Hotel[]>({ queryKey: ["/api/hotels"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: restaurants } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const { data: places } = useQuery<Place[]>({ queryKey: ["/api/places"] });
  const [filter, setFilter] = useState<FilterType>("all");
  const [dbSubFilter, setDbSubFilter] = useState("all");
  const [addPlace, setAddPlace] = useState<Place | null>(null);

  const sortedDays = days?.slice().sort((a, b) => a.sortOrder - b.sortOrder).filter(d => d.dayNumber > 0);
  const dayMap = new Map<number, Day>();
  sortedDays?.forEach(d => dayMap.set(d.id, d));

  const markers = useMemo(() => {
    const result: MarkerData[] = [];
    const seen = new Set<string>();

    if (filter === "database") {
      places?.forEach(p => {
        const coords = findCoords(p.name);
        if (!coords) return;
        const group = getPlaceGroup(p.category);
        if (dbSubFilter !== "all" && group !== dbSubFilter) return;
        const key = `${coords[0].toFixed(3)},${coords[1].toFixed(3)}-place-${p.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          result.push({
            id: `place-${p.id}`, lat: coords[0], lng: coords[1],
            name: p.name, nameAr: p.nameAr, type: "place",
            category: p.category, mapUrl: p.googleMapsUrl,
            bookingUrl: p.bookingUrl, officialWebsite: p.officialWebsite,
            icon: dbIcon, placeId: p.id,
          });
        }
      });
      return result;
    }

    if (filter === "all" || filter === "hotels") {
      hotels?.forEach(h => {
        const coords = findCoords(h.name);
        if (coords) {
          const key = `${coords[0].toFixed(3)},${coords[1].toFixed(3)}-hotel`;
          if (!seen.has(key)) {
            seen.add(key);
            result.push({
              id: `hotel-${h.id}`, lat: coords[0], lng: coords[1],
              name: h.name, nameAr: h.nameAr, type: "hotel",
              mapUrl: h.mapUrl, bookingUrl: h.bookingUrl,
              officialWebsite: h.officialWebsite, icon: hotelIcon,
              category: `${h.cityAr} • ${h.nights} ليالي`,
            });
          }
        }
      });
    }

    if (filter === "all" || filter === "activities") {
      activities?.forEach(a => {
        const day = dayMap.get(a.dayId);
        if (!day || day.dayNumber <= 0) return;
        const coords = a.latitude && a.longitude
          ? [a.latitude, a.longitude] as [number, number]
          : findCoords(a.name);
        if (coords) {
          const key = `${coords[0].toFixed(3)},${coords[1].toFixed(3)}-${a.name.toLowerCase().slice(0, 10)}`;
          if (!seen.has(key)) {
            seen.add(key);
            result.push({
              id: `act-${a.id}`, lat: coords[0], lng: coords[1],
              name: a.name, nameAr: a.nameAr, type: "activity",
              dayNumber: day.dayNumber, dateStr: day.dateStr,
              category: a.category, mapUrl: a.mapUrl,
              bookingUrl: a.bookingUrl, officialWebsite: a.officialWebsite,
              icon: activityIcon,
            });
          }
        }
      });
    }

    if (filter === "all" || filter === "restaurants") {
      restaurants?.forEach(r => {
        const day = dayMap.get(r.dayId);
        if (!day || day.dayNumber <= 0) return;
        const coords = findCoords(r.name);
        if (coords) {
          const key = `${coords[0].toFixed(3)},${coords[1].toFixed(3)}-rest`;
          if (!seen.has(key)) {
            seen.add(key);
            result.push({
              id: `rest-${r.id}`, lat: coords[0], lng: coords[1],
              name: r.name, nameAr: r.nameAr, type: "restaurant",
              dayNumber: day.dayNumber, dateStr: day.dateStr,
              category: r.typeAr || r.type, mapUrl: r.mapUrl,
              bookingUrl: r.bookingUrl, officialWebsite: r.officialWebsite,
              icon: restaurantIcon,
            });
          }
        }
      });
    }

    return result;
  }, [hotels, activities, restaurants, days, places, filter, dbSubFilter]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] pb-24">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-map-title">خريطة الأماكن</h1>
          <span className="text-xs text-white/40 mr-auto">{markers.length} مكان</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide" data-testid="map-filter">
          {([
            { key: "all" as FilterType, label: "الكل", icon: null },
            { key: "hotels" as FilterType, label: "الفنادق", icon: null },
            { key: "activities" as FilterType, label: "الأنشطة", icon: null },
            { key: "restaurants" as FilterType, label: "المطاعم", icon: null },
            { key: "database" as FilterType, label: "استعراض قاعدة البيانات", icon: <Database className="w-3 h-3" /> },
          ]).map(f => (
            <button
              key={f.key}
              onClick={() => { setFilter(f.key); if (f.key !== "database") setDbSubFilter("all"); }}
              className={`shrink-0 text-xs font-medium px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                filter === f.key
                  ? f.key === "database" ? "bg-violet-600 text-white shadow-sm" : "bg-[#13202b] text-[#e2c36b] shadow-sm"
                  : "bg-white border border-stone-200 text-slate-600 hover:border-stone-300"
              }`}
              data-testid={`map-filter-${f.key}`}
            >
              {f.icon}{f.label}
            </button>
          ))}
        </div>

        {filter === "database" && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide" data-testid="db-sub-filter">
            {dbSubFilters.map(f => (
              <button
                key={f.key}
                onClick={() => setDbSubFilter(f.key)}
                className={`shrink-0 text-[11px] font-medium px-3 py-1 rounded-full transition-all ${
                  dbSubFilter === f.key
                    ? "bg-violet-100 text-violet-700 border border-violet-200"
                    : "bg-stone-50 border border-stone-150 text-slate-500 hover:border-stone-300"
                }`}
                data-testid={`db-sub-${f.key}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm" style={{ height: 380 }} data-testid="map-container">
          <MapContainer
            center={[-33.93, 20.5]}
            zoom={7}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds markers={markers} />
            {markers.map(m => (
              <Marker key={m.id} position={[m.lat, m.lng]} icon={m.icon}>
                <Popup>
                  <div dir="rtl" className="min-w-[180px]" data-testid={`popup-${m.id}`}>
                    <p className="font-bold text-sm text-slate-900 mb-0.5">{m.nameAr}</p>
                    <p className="text-[11px] text-slate-500 mb-1" dir="ltr">{m.name}</p>
                    {m.dayNumber && (
                      <p className="text-[10px] text-slate-400 mb-1">يوم {m.dayNumber} • {m.dateStr}</p>
                    )}
                    {m.category && (
                      <span className="inline-block text-[10px] bg-stone-100 text-slate-600 px-1.5 py-0.5 rounded-full mb-2">{m.category}</span>
                    )}
                    <div className="flex gap-2 flex-wrap mt-1">
                      {m.mapUrl && (
                        <a href={m.mapUrl} target="_blank" rel="noreferrer" className="text-[11px] text-sky-600 hover:underline flex items-center gap-0.5" data-testid={`popup-map-${m.id}`}>
                          <Navigation className="w-3 h-3" /> Google Maps
                        </a>
                      )}
                      {m.bookingUrl && (
                        <a href={m.bookingUrl} target="_blank" rel="noreferrer" className="text-[11px] text-amber-600 hover:underline flex items-center gap-0.5" data-testid={`popup-book-${m.id}`}>
                          <Ticket className="w-3 h-3" /> احجز
                        </a>
                      )}
                      {m.officialWebsite && (
                        <a href={m.officialWebsite} target="_blank" rel="noreferrer" className="text-[11px] text-slate-500 hover:underline flex items-center gap-0.5">
                          <Globe className="w-3 h-3" /> الموقع
                        </a>
                      )}
                    </div>
                    {m.type === "place" && m.placeId && (
                      <button
                        onClick={() => {
                          const p = places?.find(pl => pl.id === m.placeId);
                          if (p) setAddPlace(p);
                        }}
                        className="mt-2 w-full text-[11px] font-medium bg-violet-100 hover:bg-violet-200 text-violet-700 px-3 py-1.5 rounded-lg flex items-center justify-center gap-1 transition"
                        data-testid={`popup-add-${m.id}`}
                      >
                        <Plus className="w-3 h-3" /> أضف لليوم
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="flex items-center gap-4 flex-wrap text-[10px] text-slate-500" data-testid="map-legend">
          <div className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-white shadow flex items-center justify-center text-[8px]">🏨</div> فنادق</div>
          <div className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded-full bg-sky-500 border-2 border-white shadow flex items-center justify-center text-[8px]">📍</div> أنشطة</div>
          <div className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded-full bg-rose-600 border-2 border-white shadow flex items-center justify-center text-[8px]">🍽</div> مطاعم</div>
          {filter === "database" && (
            <div className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded-full bg-violet-500 border-2 border-white shadow flex items-center justify-center text-[8px]">🗂</div> قاعدة البيانات</div>
          )}
        </div>

        {filter === "database" ? (
          <section>
            <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-violet-500" /> أماكن من قاعدة البيانات
              <span className="text-[10px] font-normal text-slate-400 mr-1">({markers.length} مكان)</span>
            </p>
            <div className="space-y-1.5">
              {places?.filter(p => {
                if (!findCoords(p.name)) return false;
                if (dbSubFilter === "all") return true;
                return getPlaceGroup(p.category) === dbSubFilter;
              }).map(place => (
                <div
                  key={place.id}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-violet-200 hover:bg-violet-50/30 transition"
                  data-testid={`db-place-${place.id}`}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                      <Database className="w-3.5 h-3.5 text-violet-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{place.nameAr}</p>
                      <div className="flex items-center gap-2">
                        {place.category && <span className="text-[10px] text-slate-400">{place.category}</span>}
                        {place.city && <span className="text-[10px] text-slate-300">• {place.city}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {place.googleMapsUrl && (
                      <a href={place.googleMapsUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-sky-50 p-2 text-sky-600 hover:bg-sky-100 transition" data-testid={`db-map-${place.id}`}>
                        <Navigation className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => setAddPlace(place)}
                      className="rounded-lg bg-violet-50 p-2 text-violet-600 hover:bg-violet-100 transition"
                      data-testid={`db-add-${place.id}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section>
              <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                <BedDouble className="w-3.5 h-3.5 text-amber-500" /> الفنادق
              </p>
              <div className="space-y-2">
                {hotels?.map(hotel => (
                  <div key={hotel.id} className="rounded-xl border border-stone-200 bg-white p-3 flex items-center justify-between" data-testid={`map-hotel-${hotel.id}`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                        <BedDouble className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{hotel.nameAr}</p>
                        <p className="text-[11px] text-slate-500">{hotel.cityAr} • {hotel.stayStart} → {hotel.stayEnd}</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {hotel.mapUrl && (
                        <a href={hotel.mapUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-sky-50 p-2 text-sky-600 hover:bg-sky-100 transition" data-testid={`map-hotel-link-${hotel.id}`}>
                          <Navigation className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {sortedDays?.map(day => {
              const dayActs = (activities || []).filter(a => a.dayId === day.id && a.mapUrl);
              const dayRests = (restaurants || []).filter(r => r.dayId === day.id && r.mapUrl);
              if (dayActs.length === 0 && dayRests.length === 0) return null;
              const variantLabel = day.variant ? ` (${day.variant})` : "";
              const dayColor = getDayColor(day.dayNumber);

              return (
                <section key={day.id}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${dayColor}`}>يوم {day.dayNumber}{variantLabel}</span>
                    <span className="text-[11px] text-slate-500">{day.dateStr}</span>
                    <span className="text-[10px] text-slate-400">{dayActs.length + dayRests.length} مكان</span>
                  </div>
                  <div className="space-y-1.5">
                    {dayActs.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                      <a
                        key={`act-${act.id}`}
                        href={act.mapUrl!}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-sky-200 hover:bg-sky-50/30 transition"
                        data-testid={`map-activity-${act.id}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-sky-50 flex items-center justify-center">
                            <MapPin className="w-3.5 h-3.5 text-sky-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{act.nameAr}</p>
                            {act.category && <p className="text-[10px] text-slate-400">{act.category}</p>}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </a>
                    ))}
                    {dayRests.sort((a, b) => a.sortOrder - b.sortOrder).map(rest => (
                      <a
                        key={`rest-${rest.id}`}
                        href={rest.mapUrl!}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-rose-200 hover:bg-rose-50/30 transition"
                        data-testid={`map-restaurant-${rest.id}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center">
                            <Utensils className="w-3.5 h-3.5 text-rose-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{rest.nameAr}</p>
                            {rest.typeAr && <p className="text-[10px] text-slate-400">{rest.typeAr}</p>}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        )}
      </div>

      {addPlace && days && (
        <AddToDayDialog place={addPlace} days={days} onClose={() => setAddPlace(null)} />
      )}
    </div>
  );
}
