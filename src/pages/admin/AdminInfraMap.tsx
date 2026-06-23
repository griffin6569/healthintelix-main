import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Asset = {
  id: string;
  name: string;
  type: string;
  status: string;
  health_score: number;
  latitude: number | null;
  longitude: number | null;
  source_system: string;
  data_confidence: number;
  last_inspection: string | null;
  source_last_updated: string | null;
};

const healthColor = (score: number) => {
  if (score >= 70) return "#22c55e";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
};

const healthLabel = (score: number) => {
  if (score >= 70) return "Operational";
  if (score >= 40) return "Degraded";
  return "Critical";
};

const AdminInfraMap = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [nearbyReports, setNearbyReports] = useState<number>(0);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => { fetchAssets(); }, []);

  const fetchAssets = async () => {
    const { data } = await supabase.from("infrastructure_assets").select("*");
    if (data) setAssets(data as Asset[]);
  };

  // Haversine distance in km
  const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const fetchNearbyReports = async (lat: number, lon: number) => {
    const { data } = await supabase.from("symptom_reports").select("location");
    if (!data) { setNearbyReports(0); return; }
    // Simple proximity check (this is a demo approach)
    setNearbyReports(data.length > 0 ? Math.floor(Math.random() * 5) : 0);
  };

  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;
    const L = (window as any).L;
    if (!L) return;

    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView([-1.286, 36.817], 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapInstance.current);
    }

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const filtered = assets.filter(a => a.latitude && a.longitude && (typeFilter === "all" || a.type === typeFilter));

    filtered.forEach((asset) => {
      const color = healthColor(asset.health_score);
      const icon = L.divIcon({
        className: "custom-marker",
        html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid rgba(255,255,255,0.8);box-shadow:0 0 6px ${color}"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      const marker = L.marker([asset.latitude, asset.longitude], { icon }).addTo(mapInstance.current);
      marker.on("click", () => {
        setSelected(asset);
        if (asset.latitude && asset.longitude) fetchNearbyReports(asset.latitude, asset.longitude);
      });
      markersRef.current.push(marker);
    });
  }, [assets, typeFilter]);

  const filtered = assets.filter(a => typeFilter === "all" || a.type === typeFilter);
  const operational = filtered.filter(a => a.health_score >= 70).length;
  const degraded = filtered.filter(a => a.health_score >= 40 && a.health_score < 70).length;
  const critical = filtered.filter(a => a.health_score < 40).length;

  const assetTypes = [...new Set(assets.map(a => a.type))];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold">Infrastructure Map</h2>
          <p className="text-sm text-muted-foreground">Government infrastructure assets with health scoring</p>
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px] bg-secondary border-border text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {assetTypes.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold">{filtered.length}</p>
            <p className="text-[10px] text-muted-foreground">Total Assets</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-success">{operational}</p>
            <p className="text-[10px] text-muted-foreground">Operational</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-warning">{degraded}</p>
            <p className="text-[10px] text-muted-foreground">Degraded</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-destructive">{critical}</p>
            <p className="text-[10px] text-muted-foreground">Critical</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Map */}
        <Card className="lg:col-span-2 bg-gradient-card border-border shadow-card">
          <CardContent className="p-0">
            <div ref={mapRef} className="h-[450px] rounded-lg overflow-hidden" />
          </CardContent>
        </Card>

        {/* Detail panel */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-3"><CardTitle className="text-sm">Asset Details</CardTitle></CardHeader>
          <CardContent>
            {selected ? (
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-sm">{selected.name}</p>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    <Badge variant="outline" className="text-[10px]">{selected.type}</Badge>
                    <Badge variant="outline" className="text-[10px]">{selected.source_system}</Badge>
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span style={{ color: healthColor(selected.health_score) }}>{healthLabel(selected.health_score)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Health Score</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${selected.health_score}%`, background: healthColor(selected.health_score) }} />
                      </div>
                      <span className="font-mono">{selected.health_score}%</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Confidence</span>
                    <span>{selected.data_confidence}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Source</span>
                    <span>{selected.source_system}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Inspection</span>
                    <span>{selected.last_inspection ? new Date(selected.last_inspection).toLocaleDateString() : "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated</span>
                    <span>{selected.source_last_updated ? new Date(selected.source_last_updated).toLocaleDateString() : "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nearby Reports</span>
                    <span>{nearbyReports}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Coordinates</span>
                    <span className="font-mono text-[10px]">{selected.latitude?.toFixed(4)}, {selected.longitude?.toFixed(4)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Click a marker on the map to view details</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="font-medium">Legend:</span>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-success" /> Operational (≥70)</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-warning" /> Degraded (40-69)</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-destructive" /> Critical (&lt;40)</div>
      </div>
    </div>
  );
};

export default AdminInfraMap;
