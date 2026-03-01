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
        scrollWheelZoom: false,
      });

      leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const customIcon = leaflet.divIcon({
        className: "custom-marker",
        html: `<div style="background:#2a7f8f;width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3" fill="#2a7f8f"/></svg>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      const completedIcon = leaflet.divIcon({
        className: "custom-marker",
        html: `<div style="background:#22c55e;width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><polyline points="20 6 9 17 4 12" stroke="white" stroke-width="3" fill="none"/></svg>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      activitiesWithCoords.forEach((activity) => {
        const icon = activity.completed ? completedIcon : customIcon;
        const marker = leaflet.marker([activity.latitude!, activity.longitude!], { icon }).addTo(map);
        const popupEl = document.createElement("div");
        popupEl.style.cssText = "text-align:center;direction:rtl;font-family:Tajawal,sans-serif;";
        const strong = document.createElement("strong");
        strong.textContent = activity.nameAr;
        popupEl.appendChild(strong);
        if (activity.time) {
          popupEl.appendChild(document.createElement("br"));
          const timeSpan = document.createElement("span");
          timeSpan.style.color = "#666";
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
