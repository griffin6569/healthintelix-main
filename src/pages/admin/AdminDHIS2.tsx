import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import {
  RefreshCw, Database, MapPin, Activity, TrendingUp, AlertTriangle,
  Building2, Skull, CheckCircle2, Download,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

const PIE_COLORS = ["hsl(187 80% 48%)", "hsl(38 92% 50%)", "hsl(142 70% 45%)", "hsl(0 72% 51%)", "hsl(262 83% 58%)", "hsl(200 80% 50%)"];

const AdminDHIS2 = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [filterCounty, setFilterCounty] = useState<string>("all");
  const [filterDisease, setFilterDisease] = useState<string>("all");

  const fetchData = async () => {
    setLoading(true);
    const { data: rows } = await supabase
      .from("dhis2_facility_data")
      .select("*")
      .order("case_count", { ascending: false })
      .limit(1000);
    if (rows) setData(rows);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSync = async (action: string) => {
    setSyncing(true);
    try {
      const { data: result, error } = await supabase.functions.invoke("dhis2-sync", {
        body: { action },
      });
      if (error) throw error;
      toast.success(`DHIS2 sync complete: ${result.records_inserted} records loaded`);
      fetchData();
    } catch (e: any) {
      toast.error(`Sync failed: ${e.message}`);
    }
    setSyncing(false);
  };

  // Derived data
  const counties = useMemo(() => [...new Set(data.map(d => d.county).filter(Boolean))].sort(), [data]);
  const diseases = useMemo(() => [...new Set(data.map(d => d.disease).filter(Boolean))].sort(), [data]);

  const filtered = useMemo(() => data.filter(d =>
    (filterCounty === "all" || d.county === filterCounty) &&
    (filterDisease === "all" || d.disease === filterDisease)
  ), [data, filterCounty, filterDisease]);

  const totalCases = filtered.reduce((s, d) => s + (d.case_count || 0), 0);
  const totalDeaths = filtered.reduce((s, d) => s + (d.death_count || 0), 0);
  const totalConfirmed = filtered.reduce((s, d) => s + (d.confirmed_count || 0), 0);
  const uniqueFacilities = new Set(filtered.map(d => d.facility_code)).size;

  // Cases by county
  const byCounty = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach(d => map.set(d.county, (map.get(d.county) || 0) + (d.case_count || 0)));
    return Array.from(map.entries())
      .map(([county, cases]) => ({ county, cases }))
      .sort((a, b) => b.cases - a.cases)
      .slice(0, 10);
  }, [filtered]);

  // Cases by disease
  const byDisease = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach(d => map.set(d.disease, (map.get(d.disease) || 0) + (d.case_count || 0)));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  // CFR by disease
  const cfrByDisease = useMemo(() => {
    const map = new Map<string, { cases: number; deaths: number }>();
    filtered.forEach(d => {
      const prev = map.get(d.disease) || { cases: 0, deaths: 0 };
      map.set(d.disease, { cases: prev.cases + (d.case_count || 0), deaths: prev.deaths + (d.death_count || 0) });
    });
    return Array.from(map.entries()).map(([disease, { cases, deaths }]) => ({
      disease,
      cfr: cases > 0 ? ((deaths / cases) * 100).toFixed(1) : "0",
    }));
  }, [filtered]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading DHIS2 data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Database className="h-6 w-6 text-primary" />
            DHIS2 Integration — Kenya
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Facility-level disease data from the National Health Information System
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleSync("sync")} disabled={syncing}>
            <RefreshCw className={`h-3 w-3 mr-1 ${syncing ? "animate-spin" : ""}`} />
            Sync DHIS2
          </Button>
          <Button size="sm" onClick={() => handleSync("demo")} disabled={syncing}>
            <Download className={`h-3 w-3 mr-1 ${syncing ? "animate-spin" : ""}`} />
            Load Demo Data
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Cases", value: totalCases.toLocaleString(), icon: Activity, color: "text-primary" },
          { label: "Deaths", value: totalDeaths.toLocaleString(), icon: Skull, color: "text-destructive" },
          { label: "Confirmed", value: totalConfirmed.toLocaleString(), icon: CheckCircle2, color: "text-success" },
          { label: "Facilities", value: uniqueFacilities, icon: Building2, color: "text-warning" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-1">
                <Icon className={`h-5 w-5 ${color} opacity-70`} />
                <span className="text-2xl font-bold font-mono">{value}</span>
              </div>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <Select value={filterCounty} onValueChange={setFilterCounty}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Counties" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Counties</SelectItem>
            {counties.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterDisease} onValueChange={setFilterDisease}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Diseases" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Diseases</SelectItem>
            {diseases.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Cases by County
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {byCounty.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byCounty} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 18%)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "hsl(215 20% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="county" tick={{ fill: "hsl(215 20% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(222 44% 9%)", border: "1px solid hsl(222 30% 18%)", borderRadius: "8px", fontSize: "11px" }} />
                    <Bar dataKey="cases" fill="hsl(187 80% 48%)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No data — click Load Demo Data</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-warning" />
              Cases by Disease
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {byDisease.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byDisease} cx="50%" cy="50%" innerRadius={45} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {byDisease.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "hsl(222 44% 9%)", border: "1px solid hsl(222 30% 18%)", borderRadius: "8px", fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No data</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CFR + Table */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Case Fatality Rate
            </CardTitle>
            <CardDescription className="text-xs">Deaths as % of total cases</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {cfrByDisease.map(({ disease, cfr }) => (
              <div key={disease} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{disease}</span>
                <div className="flex items-center gap-2">
                  <Progress value={Math.min(parseFloat(cfr) * 10, 100)} className="w-16 h-1.5" />
                  <span className={`text-xs font-mono w-10 text-right ${parseFloat(cfr) > 3 ? "text-destructive" : "text-muted-foreground"}`}>
                    {cfr}%
                  </span>
                </div>
              </div>
            ))}
            {cfrByDisease.length === 0 && <p className="text-sm text-muted-foreground">No data</p>}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Facility Reports
            </CardTitle>
            <CardDescription className="text-xs">Top facilities by case count</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[300px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Facility</TableHead>
                    <TableHead className="text-xs">County</TableHead>
                    <TableHead className="text-xs">Disease</TableHead>
                    <TableHead className="text-xs text-right">Cases</TableHead>
                    <TableHead className="text-xs text-right">Deaths</TableHead>
                    <TableHead className="text-xs">Period</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.slice(0, 15).map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-xs font-medium">{row.facility_name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{row.county}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[9px]">{row.disease}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-right font-mono">{row.case_count}</TableCell>
                      <TableCell className={`text-xs text-right font-mono ${row.death_count > 0 ? "text-destructive" : ""}`}>
                        {row.death_count}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{row.period}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No facility data — load demo or sync DHIS2</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDHIS2;
