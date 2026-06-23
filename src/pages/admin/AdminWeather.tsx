import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Cloud, Droplets, Thermometer, Wind, RefreshCw, AlertTriangle, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";

export default function AdminWeather() {
  const [syncing, setSyncing] = useState(false);

  const { data: weatherData, refetch } = useQuery({
    queryKey: ["weather-data"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("weather_data")
        .select("*")
        .order("date", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await supabase.functions.invoke("weather-disease-sync", {
        body: { days_back: 7 },
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      if (resp.error) throw resp.error;
      toast.success(`Weather data synced for ${resp.data.results?.length} locations`);
      refetch();
    } catch (e: any) {
      toast.error(e.message || "Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  const riskColor = (score: number) => {
    if (score >= 70) return "destructive";
    if (score >= 40) return "default";
    return "secondary";
  };

  // Group latest per location for summary cards
  const latestByLocation = weatherData?.reduce((acc, row) => {
    if (!acc[row.location]) acc[row.location] = row;
    return acc;
  }, {} as Record<string, any>) ?? {};

  const locationSummaries = Object.values(latestByLocation);

  // Chart data: last 7 days for top location
  const chartLocations = ["Nairobi", "Mombasa", "Kisumu", "Kampala"];
  const chartData = weatherData
    ?.filter((d: any) => chartLocations.includes(d.location))
    ?.reduce((acc: any[], d: any) => {
      let entry = acc.find((e) => e.date === d.date);
      if (!entry) { entry = { date: d.date }; acc.push(entry); }
      entry[`${d.location}_risk`] = d.disease_risk_score;
      entry[`${d.location}_rain`] = Number(d.rainfall_mm);
      return acc;
    }, [])
    ?.sort((a: any, b: any) => a.date.localeCompare(b.date))
    ?.slice(-7) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Weather-Disease Correlation</h1>
          <p className="text-muted-foreground text-sm">Climate data correlated with disease risk across East Africa</p>
        </div>
        <Button onClick={handleSync} disabled={syncing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} />
          Sync Weather Data
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Cloud className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-2xl font-bold">{locationSummaries.length}</p>
              <p className="text-xs text-muted-foreground">Locations Monitored</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <div>
              <p className="text-2xl font-bold">
                {locationSummaries.filter((l: any) => l.disease_risk_score >= 70).length}
              </p>
              <p className="text-xs text-muted-foreground">High Risk Locations</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Droplets className="h-8 w-8 text-blue-400" />
            <div>
              <p className="text-2xl font-bold">
                {locationSummaries.length > 0 ? Math.max(...locationSummaries.map((l: any) => Number(l.rainfall_mm) || 0)).toFixed(0) : 0}mm
              </p>
              <p className="text-xs text-muted-foreground">Peak Rainfall</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Thermometer className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-2xl font-bold">
                {locationSummaries.length > 0 ? Math.max(...locationSummaries.map((l: any) => Number(l.temperature_max) || 0)).toFixed(0) : 0}°C
              </p>
              <p className="text-xs text-muted-foreground">Peak Temperature</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Disease Risk Score Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Nairobi_risk" name="Nairobi" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Mombasa_risk" name="Mombasa" stroke="#f97316" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Kisumu_risk" name="Kisumu" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Kampala_risk" name="Kampala" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Rainfall (mm)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Nairobi_rain" name="Nairobi" fill="hsl(var(--primary))" />
                  <Bar dataKey="Mombasa_rain" name="Mombasa" fill="#f97316" />
                  <Bar dataKey="Kisumu_rain" name="Kisumu" fill="#10b981" />
                  <Bar dataKey="Kampala_rain" name="Kampala" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Location Details Table */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Location Risk Assessment</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Location</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Temp</TableHead>
                <TableHead>Rain</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Risk Diseases</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {locationSummaries.map((row: any) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.location}</TableCell>
                  <TableCell>{row.country}</TableCell>
                  <TableCell>{Number(row.temperature_avg).toFixed(1)}°C</TableCell>
                  <TableCell>{Number(row.rainfall_mm).toFixed(1)}mm</TableCell>
                  <TableCell>
                    <Badge variant={riskColor(row.disease_risk_score)}>
                      {row.disease_risk_score}/100
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(row.risk_diseases || []).map((d: string) => (
                        <Badge key={d} variant="outline" className="text-[10px]">{d}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{row.date}</TableCell>
                </TableRow>
              ))}
              {(!locationSummaries || locationSummaries.length === 0) && (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No weather data yet. Click "Sync Weather Data" to fetch.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
