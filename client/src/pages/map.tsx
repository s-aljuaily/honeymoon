import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin, ExternalLink, Navigation, BedDouble, Ticket, Globe,
  ChevronDown, Filter
} from "lucide-react";
import type { Day, Hotel, Activity } from "@shared/schema";

function createColorIcon(color: string) {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      width: 28px; height: 28px; border-radius: 50%; background: ${color};
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex; align-items: center; justify-content: center;
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

const hotelIcon = createColorIcon("#f59e0b");
const capeTownIcon = createColorIcon("#0ea5e9");
const safariIcon = createColorIcon("#d97706");
const gardenRouteIcon = createColorIcon("#10b981");
const returnIcon = createColorIcon("#8b5cf6");

function getActivityIcon(dayNumber: number) {
  if (dayNumber <= 4) return capeTownIcon;
  if (dayNumber === 5) return safariIcon;
  if (dayNumber <= 9) return gardenRouteIcon;
  return returnIcon;
}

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
  type: "hotel" | "activity";
  dayNumber?: number;
  dateStr?: string;
  category?: string | null;
  mapUrl?: string | null;
  bookingUrl?: string | null;
  officialWebsite?: string | null;
  icon: L.DivIcon;
}

const defaultHotelCoords: Record<string, [number, number]> = {
  "Lion's Eye": [-33.9530, 18.3851],
  "Botlierskop": [-34.0206, 22.1122],
  "Views Boutique Hotel & Spa": [-33.9980, 22.5785],
  "The Rockefeller Hotel by NEWMARK": [-33.9140, 18.4180],
};

const defaultActivityCoords: Record<string, [number, number]> = {
  "Camps Bay Beach": [-33.9510, 18.3770],
  "Table Mountain Aerial Cableway": [-33.9575, 18.4030],
  "Kirstenbosch National Botanical Garden": [-33.9880, 18.4320],
  "V&A Waterfront": [-33.9036, 18.4215],
  "Sport Helicopters Cape Town": [-33.9045, 18.4195],
  "Sea Point Promenade": [-33.9160, 18.3810],
  "GOLD Restaurant": [-33.9205, 18.4095],
  "Boulders Penguin Colony": [-34.1975, 18.4510],
  "Cape Point & Cape of Good Hope": [-34.3568, 18.4974],
  "Chapman's Peak Drive": [-34.0840, 18.3580],
  "Atlantis Dunes": [-33.6685, 18.4580],
  "Cool Runnings Toboggan Park": [-33.8815, 18.4975],
  "Botlierskop Private Game Reserve": [-34.0206, 22.1122],
  "Mossel Bay": [-34.1831, 22.1461],
  "Dolphin Point Lookout": [-33.9930, 22.5810],
  "Salinas Beach Restaurant": [-33.9960, 22.5840],
  "Wild Oats Community Farmers Market": [-33.8690, 22.8030],
  "Knysna Lagoon Charters": [-34.0410, 23.0465],
  "Knysna Heads": [-34.0770, 23.0625],
  "Knysna Waterfront": [-34.0375, 23.0435],
  "Monkeyland Primate Sanctuary": [-33.9195, 23.4600],
  "Birds of Eden": [-33.9210, 23.4650],
  "Bloukrans Bungy": [-33.9700, 23.6435],
  "Tsitsikamma Canopy Tour": [-33.9640, 23.6350],
  "Wilderness Beach": [-33.9990, 22.5750],
  "Kaaimans Adventures": [-33.9910, 22.5720],
  "Views Boutique Hotel & Spa": [-33.9980, 22.5785],
  "The Girls Restaurant": [-33.9970, 22.5800],
  "Hermanus Whale Watchers": [-34.4210, 19.2350],
  "Southern Right Charters": [-34.4190, 19.2370],
  "Bientang's Cave Restaurant": [-34.4170, 19.2340],
  "Cliff Path / Cliff Walk Hermanus": [-34.4160, 19.2420],
  "Canal Walk Shopping Centre": [-33.8930, 18.5110],
  "Mojo Market": [-33.9175, 18.3835],
  "Greenmarket Square": [-33.9210, 18.4230],
  "Old Biscuit Mill": [-33.9290, 18.4510],
  "Paranga": [-33.9498, 18.3775],
  "The Codfather Seafood & Sushi": [-33.9505, 18.3785],
  "Mantra Cafe": [-33.9512, 18.3790],
};

function FitBounds({ markers }: { markers: MarkerData[] }) {
  const map = useMap();
  useMemo(() => {
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [markers.length]);
  return null;
}

export default function MapPage() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: hotels } = useQuery<Hotel[]>({ queryKey: ["/api/hotels"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const [filter, setFilter] = useState<"all" | "hotels" | "activities">("all");

  const sortedDays = days?.slice().sort((a, b) => a.sortOrder - b.sortOrder).filter(d => d.dayNumber > 0);
  const dayMap = new Map<number, Day>();
  sortedDays?.forEach(d => dayMap.set(d.id, d));

  const markers = useMemo(() => {
    const result: MarkerData[] = [];

    if (filter === "all" || filter === "hotels") {
      hotels?.forEach(h => {
        const coords = defaultHotelCoords[h.name];
        if (coords) {
          result.push({
            id: `hotel-${h.id}`, lat: coords[0], lng: coords[1],
            name: h.name, nameAr: h.nameAr, type: "hotel",
            mapUrl: h.mapUrl, bookingUrl: h.bookingUrl,
            officialWebsite: h.officialWebsite, icon: hotelIcon,
            category: `${h.cityAr} • ${h.nights} ليالي`,
          });
        }
      });
    }

    if (filter === "all" || filter === "activities") {
      activities?.forEach(a => {
        const day = dayMap.get(a.dayId);
        if (!day || day.dayNumber <= 0) return;
        const coords = defaultActivityCoords[a.name];
        if (coords) {
          result.push({
            id: `act-${a.id}`, lat: coords[0], lng: coords[1],
            name: a.name, nameAr: a.nameAr, type: "activity",
            dayNumber: day.dayNumber, dateStr: day.dateStr,
            category: a.category, mapUrl: a.mapUrl,
            bookingUrl: a.bookingUrl, officialWebsite: a.officialWebsite,
            icon: getActivityIcon(day.dayNumber),
          });
        }
      });
    }

    return result;
  }, [hotels, activities, days, filter]);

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
        <div className="flex gap-2 mb-2" data-testid="map-filter">
          {[
            { key: "all" as const, label: "الكل" },
            { key: "hotels" as const, label: "الفنادق" },
            { key: "activities" as const, label: "الأنشطة" },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`text-xs font-medium px-3.5 py-1.5 rounded-full transition-all ${
                filter === f.key
                  ? "bg-[#13202b] text-[#e2c36b] shadow-sm"
                  : "bg-white border border-stone-200 text-slate-600 hover:border-stone-300"
              }`}
              data-testid={`map-filter-${f.key}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm" style={{ height: 350 }} data-testid="map-container">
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
                      <p className="text-[10px] text-slate-400 mb-1">
                        يوم {m.dayNumber} • {m.dateStr}
                      </p>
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
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="flex items-center gap-3 flex-wrap text-[10px] text-slate-500" data-testid="map-legend">
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-amber-500 border-2 border-white shadow" /> فنادق</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-sky-500 border-2 border-white shadow" /> كيب تاون</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-amber-600 border-2 border-white shadow" /> السفاري</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow" /> جاردن روت</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-violet-500 border-2 border-white shadow" /> العودة</div>
        </div>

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
          if (dayActs.length === 0) return null;
          const variantLabel = day.variant ? ` (${day.variant})` : "";
          const dayColor = getDayColor(day.dayNumber);

          return (
            <section key={day.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${dayColor}`}>يوم {day.dayNumber}{variantLabel}</span>
                <span className="text-[11px] text-slate-500">{day.dateStr}</span>
                <span className="text-[10px] text-slate-400">{dayActs.length} مكان</span>
              </div>
              <div className="space-y-1.5">
                {dayActs.sort((a, b) => a.sortOrder - b.sortOrder).map(act => (
                  <a
                    key={act.id}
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
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
