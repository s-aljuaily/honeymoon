import { useEffect, useRef } from "react";
import type { Activity } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";

interface TripMapProps {
  activities: Activity[];
  dayId?: number;
}

export default function TripMap({ activities, dayId }: TripMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const activitiesWithCoords = activities.filter((a) => a.latitude && a.longitude);

  const activitiesKey = activitiesWithCoords.map(a => `${a.id}-${a.completed}`).join(",");

  useEffect(() => {
    if (!mapRef.current || activitiesWithCoords.length === 0) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    let cancelled = false;

    const initMap = async () => {
      const leaflet = await import("leaflet");
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !mapRef.current) return;

      const bounds = activitiesWithCoords.map((a) => [a.latitude!, a.longitude!] as [number, number]);
      const centerLat = bounds.reduce((sum, b) => sum + b[0], 0) / bounds.length;
      const centerLng = bounds.reduce((sum, b) => sum + b[1], 0) / bounds.length;

      const map = leaflet.map(mapRef.current, {
        center: [centerLat, centerLng],
        zoom: 11,
        scrollWheelZoom: true,
      });

      leaflet.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; OSM &copy; CARTO',
        maxZoom: 19,
      }).addTo(map);

      activitiesWithCoords.forEach((activity) => {
        const completed = activity.completed;
        const icon = leaflet.divIcon({
          className: "map-pin-hover",
          html: `<div style="background:${completed ? '#22c55e' : '#14b8a6'};width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;${completed ? 'box-shadow:0 0 12px rgba(34,197,94,0.4);' : ''}">
            ${completed
              ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="white" stroke-width="3" fill="none"/></svg>'
              : '<svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3" fill="#14b8a6"/></svg>'
            }
          </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        });

        const marker = leaflet.marker([activity.latitude!, activity.longitude!], { icon }).addTo(map);
        const popupEl = document.createElement("div");
        popupEl.style.cssText = "text-align:center;direction:rtl;font-family:Tajawal,sans-serif;padding:4px 0;min-width:100px;";
        if (completed) {
          const badge = document.createElement("div");
          badge.style.cssText = "background:#dcfce7;color:#16a34a;font-size:10px;padding:2px 8px;border-radius:10px;display:inline-block;margin-bottom:4px;";
          badge.textContent = "✓ تمت الزيارة";
          popupEl.appendChild(badge);
          popupEl.appendChild(document.createElement("br"));
        }
        const strong = document.createElement("strong");
        strong.style.cssText = "font-size:14px;color:#1e293b;";
        strong.textContent = activity.nameAr;
        popupEl.appendChild(strong);
        if (activity.time) {
          popupEl.appendChild(document.createElement("br"));
          const timeSpan = document.createElement("span");
          timeSpan.style.cssText = "color:#64748b;font-size:12px;";
          timeSpan.textContent = activity.time;
          popupEl.appendChild(timeSpan);
        }
        marker.bindPopup(popupEl);
      });

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [30, 30] });
      }

      mapInstanceRef.current = map;
    };

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [dayId, activitiesKey]);

  if (activitiesWithCoords.length === 0) {
    return null;
  }

  return (
    <Card className="border-0 bg-white/80 backdrop-blur-sm overflow-hidden" data-testid="trip-map">
      <CardContent className="p-0">
        <div ref={mapRef} className="h-[300px] md:h-[400px] w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}
