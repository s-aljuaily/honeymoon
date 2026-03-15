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

      activitiesWithCoords.forEach((activity, idx) => {
        const completed = activity.completed;
        const icon = leaflet.divIcon({
          className: "map-pin-hover",
          html: `<div style="background:${completed ? '#22c55e' : '#14b8a6'};width:32px;height:32px;border-radius:50%;border:3px solid white;box-shadow:0 2px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white;${completed ? 'box-shadow:0 0 16px rgba(34,197,94,0.5);' : ''}">
            ${completed
              ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="white" stroke-width="3" fill="none"/></svg>'
              : `${idx + 1}`
            }
          </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -18],
        });

        const marker = leaflet.marker([activity.latitude!, activity.longitude!], { icon }).addTo(map);
        const popupEl = document.createElement("div");
        popupEl.style.cssText = "text-align:center;direction:rtl;font-family:Tajawal,sans-serif;padding:8px 4px;min-width:150px;";
        if (completed) {
          const badge = document.createElement("div");
          badge.style.cssText = "background:#dcfce7;color:#16a34a;font-size:11px;padding:3px 10px;border-radius:10px;display:inline-block;margin-bottom:6px;font-weight:600;";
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
        if (activity.directionsUrl || activity.mapUrl) {
          popupEl.appendChild(document.createElement("br"));
          const link = document.createElement("a");
          link.href = activity.directionsUrl || activity.mapUrl || "";
          link.target = "_blank";
          link.rel = "noreferrer";
          link.style.cssText = "display:inline-flex;align-items:center;gap:4px;margin-top:6px;color:#14b8a6;font-size:12px;font-weight:600;text-decoration:none;background:#f0fdfa;padding:4px 10px;border-radius:8px;";
          link.textContent = "🧭 الاتجاهات";
          popupEl.appendChild(link);
        }
        marker.bindPopup(popupEl);
      });

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [30, 30] });
      }

      if (activitiesWithCoords.length > 1) {
        const routePoints: [number, number][] = activitiesWithCoords.map(a => [a.latitude!, a.longitude!]);
        leaflet.polyline(routePoints, { color: "#14b8a6", weight: 2.5, opacity: 0.5, dashArray: "8, 8" }).addTo(map);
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
    <Card className="border-0 bg-white/[0.08] backdrop-blur-sm overflow-hidden border-white/[0.1]" data-testid="trip-map">
      <CardContent className="p-0">
        <div ref={mapRef} className="h-[300px] md:h-[400px] w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}
