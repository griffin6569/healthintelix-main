import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Cloud, Radio, Package, Globe2, AlertTriangle, TrendingUp,
  Activity, Shield, RefreshCw, MapPin, Thermometer, Droplets,
  Wind, CheckCircle2, XCircle, Clock,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

const SEVERITY_COLORS: Record<string, string> = {
  critical: "hsl(0 72% 51%)",
  high: "hsl(25 95% 53%)",
  medium: "hsl(38 92% 50%)",
  low: "hsl(142 70% 45%)",
};

const PIE_COLORS = ["hsl(187 80% 48%)", "hsl(38 92% 50%)", "hsl(142 70% 45%)", "hsl(0 72% 51%)", "hsl(262 83% 58%)"];

const AdminExecutiveDashboard = () => {
  const [weather, setWeather] = useState<any[]>([]);
  const [signals, setSignals] = useState<any[]>([]);
  const [supply, setSupply] = useState<any[]>([]);
  const [crossBorder, setCrossBorder] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    const [w, s, sc, cb, a] = await Promise.all([
      supabase.from("weather_data").select("*").order("date", { ascending: false }).limit(100),
      supabase.from("social_media_signals").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("supply_chain_items").select("*"),
      supabase.from("cross_border_alerts").select("*").eq("is_active", true).order("created_at", { ascending: false }),
      supabase.from("alerts").select("*").eq("is_active", true).order("created_at", { ascending: false }),
    ]);
    if (w.data) setWeather(w.data);
    if (s.data) setSignals(s.data);
    if (sc.data) setSupply(sc.data);
    if (cb.data) setCrossBorder(cb.data);
    if (a.data) setAlerts(a.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  // Derived metrics
  const avgRisk = weather.length > 0
    ? Math.round(weather.reduce((sum, w) => sum + (w.disease_risk_score || 0), 0) / weather.length)
    : 0;

  const highRiskLocations = weather.filter(w => (w.disease_risk_score || 0) >= 60);
  const unverifiedSignals = signals.filter(s => !s.is_verified);
  const criticalSupply = supply.filter(s => s.status === "critical" || s.status === "low");
  const criticalCrossBorder = crossBorder.filter(cb => cb.severity === "critical" || cb.severity === "high");

  const overallThreatLevel = (() => {
    let score = 0;
    if (avgRisk >= 60) score += 3; else if (avgRisk >= 40) score += 1;
    if (criticalCrossBorder.length >= 3) score += 3; else if (criticalCrossBorder.length >= 1) score += 1;
    if (criticalSupply.length >= 5) score += 2; else if (criticalSupply.length >= 2) score += 1;
    if (unverifiedSignals.length >= 10) score += 2; else if (unverifiedSignals.length >= 5) score += 1;
    if (score >= 7) return { label: "CRITICAL", color: "bg-destructive text-destructive-foreground" };
    if (score >= 4) return { label: "ELEVATED", color: "bg-warning text-warning-foreground" };
    return { label: "NORMAL", color: "bg-success text-success-foreground" };
  })();

  // Chart: disease risk by location (latest per location)
  const locationRiskMap = new Map<string, number>();
  weather.forEach(w => {
    if (!locationRiskMap.has(w.location)) locationRiskMap.set(w.location, w.disease_risk_score || 0);
  });
  const riskByLocation = Array.from(locationRiskMap.entries())
    .map(([location, risk]) => ({ location: location.split(",")[0], risk }))
    .sort((a, b) => b.risk - a.risk)
    .slice(0, 8);

  // Chart: signals by platform
  const platformCounts = signals.reduce((acc: Record<string, number>, s) => {
    acc[s.platform] = (acc[s.platform] || 0) + 1;
    return acc;
  }, {});
  const platformData = Object.entries(platformCounts).map(([name, value]) => ({ name, value }));

  // Chart: weather risk trend (last 7 days avg)
  const dateRiskMap = new Map<string, { total: number; count: number }>();
  weather.forEach(w => {
    const d = w.date;
    if (!dateRiskMap.has(d)) dateRiskMap.set(d, { total: 0, count: 0 });
    const entry = dateRiskMap.get(d)!;
    entry.total += w.disease_risk_score || 0;
    entry.count += 1;
  });
  const riskTrend = Array.from(dateRiskMap.entries())
    .map(([date, { total, count }]) => ({ date, risk: Math.round(total / count) }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  // Supply chain summary
  const supplyByStatus = supply.reduce((acc: Record<string, number>, s) => {
    acc[s.status || "unknown"] = (acc[s.status || "unknown"] || 0) + 1;
    return acc;
  }, {});

  const statCards = [
    { label: "Avg Disease Risk", value: `${avgRisk}%`, icon: Thermometer, color: avgRisk >= 60 ? "text-destructive" : avgRisk >= 40 ? "text-warning" : "text-success" },
    { label: "Social Signals", value: signals.length, icon: Radio, color: "text-primary", sub: `${unverifiedSignals.length} unverified` },
    { label: "Supply Alerts", value: criticalSupply.length, icon: Package, color: criticalSupply.length > 0 ? "text-warning" : "text-success", sub: `of ${supply.length} items` },
    { label: "Cross-Border", value: crossBorder.length, icon: Globe2, color: criticalCrossBorder.length > 0 ? "text-destructive" : "text-success", sub: `${criticalCrossBorder.length} critical` },
    { label: "Active Alerts", value: alerts.length, icon: AlertTriangle, color: alerts.length > 3 ? "text-destructive" : "text-warning" },
    { label: "High-Risk Zones", value: highRiskLocations.length, icon: MapPin, color: highRiskLocations.length > 3 ? "text-destructive" : "text-primary" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading intelligence data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            East Africa Health Intelligence
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Unified overview — Kenya, Uganda, Tanzania, Rwanda</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={`${overallThreatLevel.color} text-xs px-3 py-1`}>
            <Shield className="h-3 w-3 mr-1" />
            THREAT: {overallThreatLevel.label}
          </Badge>
          <Button variant="outline" size="sm" onClick={fetchAll}>
            <RefreshCw className="h-3 w-3 mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map(({ label, value, icon: Icon, color, sub }) => (
          <Card key={label} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Icon className={`h-5 w-5 ${color} opacity-70`} />
                <span className="text-2xl font-bold font-mono">{value}</span>
              </div>
              <p className="text-xs text-muted-foreground">{label}</p>
              {sub && <p className="text-[10px] text-muted-foreground/60 mt-0.5">{sub}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Risk trend */}
        <Card className="lg:col-span-2 bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Disease Risk Trend
            </CardTitle>
            <CardDescription className="text-xs">Average risk score across all monitored locations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              {riskTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={riskTrend}>
                    <defs>
                      <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(187 80% 48%)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="hsl(187 80% 48%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 18%)" />
                    <XAxis dataKey="date" tick={{ fill: "hsl(215 20% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: "hsl(215 20% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(222 44% 9%)", border: "1px solid hsl(222 30% 18%)", borderRadius: "8px", fontSize: "11px" }} />
                    <Area type="monotone" dataKey="risk" stroke="hsl(187 80% 48%)" fill="url(#riskGrad)" strokeWidth={2} name="Risk Score" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No weather data — sync from Weather & Disease page</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Signals by platform */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              Signals by Platform
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              {platformData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={platformData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {platformData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "hsl(222 44% 9%)", border: "1px solid hsl(222 30% 18%)", borderRadius: "8px", fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No social signals yet</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row: risk hotspots, supply chain, cross-border */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Risk hotspots */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-warning" />
              Disease Risk Hotspots
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {riskByLocation.length > 0 ? riskByLocation.map((loc) => (
              <div key={loc.location} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground truncate mr-2">{loc.location}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <Progress value={loc.risk} className="w-20 h-1.5" />
                  <span className={`text-xs font-mono w-8 text-right ${loc.risk >= 60 ? "text-destructive" : loc.risk >= 40 ? "text-warning" : "text-success"}`}>
                    {loc.risk}%
                  </span>
                </div>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground">No weather data available</p>
            )}
          </CardContent>
        </Card>

        {/* Supply chain status */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              Supply Chain Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(supplyByStatus).length > 0 ? (
              <>
                {Object.entries(supplyByStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      {status === "adequate" ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> :
                       status === "low" ? <Clock className="h-3.5 w-3.5 text-warning" /> :
                       <XCircle className="h-3.5 w-3.5 text-destructive" />}
                      <span className="capitalize text-muted-foreground">{status}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">{count as number}</Badge>
                  </div>
                ))}
                {criticalSupply.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <p className="text-[10px] text-muted-foreground mb-1">Critical items:</p>
                    {criticalSupply.slice(0, 3).map(item => (
                      <p key={item.id} className="text-xs text-destructive truncate">• {item.item_name} — {item.facility_name}</p>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No supply chain data</p>
            )}
          </CardContent>
        </Card>

        {/* Cross-border alerts */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-destructive" />
              Active Cross-Border Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {crossBorder.length > 0 ? crossBorder.slice(0, 5).map((cb) => (
              <div key={cb.id} className="p-2 rounded-lg bg-secondary/30 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium truncate mr-2">{cb.title}</span>
                  <Badge
                    className="text-[9px] shrink-0"
                    style={{ backgroundColor: SEVERITY_COLORS[cb.severity] || SEVERITY_COLORS.medium }}
                  >
                    {cb.severity}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <MapPin className="h-2.5 w-2.5" />
                  {cb.origin_country}
                  {cb.case_count > 0 && <span>• {cb.case_count} cases</span>}
                </div>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground">No active cross-border alerts</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent social signals */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary" />
            Latest Social Signals
          </CardTitle>
          <CardDescription className="text-xs">Recent health-related signals from social media and news</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
            {signals.slice(0, 6).map((sig) => (
              <div key={sig.id} className="p-3 rounded-lg bg-secondary/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-[9px]">{sig.platform}</Badge>
                  <div className="flex items-center gap-1">
                    {sig.is_verified ? <CheckCircle2 className="h-3 w-3 text-success" /> : <Clock className="h-3 w-3 text-muted-foreground" />}
                    <span className={`text-[9px] ${sig.severity_score >= 7 ? "text-destructive" : sig.severity_score >= 4 ? "text-warning" : "text-muted-foreground"}`}>
                      Sev: {sig.severity_score}/10
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{sig.content_snippet || "No content"}</p>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
                  {sig.detected_disease && <span>{sig.detected_disease}</span>}
                  {sig.detected_location && <span>• {sig.detected_location}</span>}
                </div>
              </div>
            ))}
          </div>
          {signals.length === 0 && <p className="text-sm text-muted-foreground">No signals detected yet — run a scan from Social Signals page</p>}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminExecutiveDashboard;
