import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, AlertTriangle, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const hotspots = [
  { name: "Kisumu", risk: "critical", cases: 280, trend: "rising", lat: -0.1022, lng: 34.7617 },
  { name: "Nairobi", risk: "high", cases: 340, trend: "rising", lat: -1.2921, lng: 36.8219 },
  { name: "Mombasa", risk: "medium", cases: 195, trend: "stable", lat: -4.0435, lng: 39.6682 },
  { name: "Nakuru", risk: "medium", cases: 160, trend: "declining", lat: -0.3031, lng: 36.0800 },
  { name: "Eldoret", risk: "low", cases: 120, trend: "stable", lat: 0.5143, lng: 35.2698 },
  { name: "Garissa", risk: "high", cases: 210, trend: "rising", lat: -0.4532, lng: 39.6461 },
];

const riskColors: Record<string, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-warning text-warning-foreground",
  medium: "bg-primary/20 text-primary",
  low: "bg-success/20 text-success",
};

const dotColors: Record<string, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#3b82f6",
  low: "#22c55e",
};

const OutbreakMapSection = () => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView([-0.5, 37.8], 6);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    hotspots.forEach((spot) => {
      L.circleMarker([spot.lat, spot.lng], {
        radius: Math.max(10, spot.cases / 15),
        color: dotColors[spot.risk],
        fillColor: dotColors[spot.risk],
        fillOpacity: 0.5,
        weight: 2,
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family: sans-serif; font-size: 13px;">
            <strong>${spot.name}</strong><br/>
            ${spot.cases} signals · ${spot.risk.toUpperCase()} risk<br/>
            Trend: ${spot.trend}
          </div>`
        );
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <section id="map" className="py-20">
      <div className="container space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">
            Outbreak <span className="text-gradient-primary">Map</span>
          </h2>
          <p className="text-muted-foreground">Geographic distribution of health signals and risk zones.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 bg-gradient-card border-border shadow-card overflow-hidden">
            <CardContent className="p-0">
              <div ref={mapRef} className="h-[450px] w-full rounded-lg" style={{ background: "hsl(var(--secondary))" }} />
              <div className="flex gap-3 text-[10px] font-medium p-3">
                {["critical", "high", "medium", "low"].map((level) => (
                  <span key={level} className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full" style={{ background: dotColors[level] }} />
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Active Hotspots
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hotspots
                .sort((a, b) => b.cases - a.cases)
                .map((spot) => (
                  <div
                    key={spot.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className={`h-4 w-4 ${
                        spot.risk === "critical" ? "text-destructive" :
                        spot.risk === "high" ? "text-warning" :
                        "text-primary"
                      }`} />
                      <div>
                        <div className="text-sm font-medium">{spot.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{spot.cases} signals</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {spot.trend === "rising" && <TrendingUp className="h-3 w-3 text-destructive" />}
                      <Badge className={`text-[10px] ${riskColors[spot.risk]}`}>
                        {spot.risk.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default OutbreakMapSection;
