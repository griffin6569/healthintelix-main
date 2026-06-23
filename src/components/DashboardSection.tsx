import { TrendingUp, TrendingDown, AlertTriangle, Users, Thermometer, Droplets, Wind, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

const trendData = [
  { day: "Mon", respiratory: 42, gastrointestinal: 18, malaria: 25 },
  { day: "Tue", respiratory: 38, gastrointestinal: 22, malaria: 28 },
  { day: "Wed", respiratory: 55, gastrointestinal: 19, malaria: 30 },
  { day: "Thu", respiratory: 67, gastrointestinal: 35, malaria: 27 },
  { day: "Fri", respiratory: 82, gastrointestinal: 42, malaria: 33 },
  { day: "Sat", respiratory: 95, gastrointestinal: 55, malaria: 38 },
  { day: "Sun", respiratory: 110, gastrointestinal: 48, malaria: 42 },
];

const regionData = [
  { region: "Nairobi", cases: 340 },
  { region: "Kisumu", cases: 280 },
  { region: "Mombasa", cases: 195 },
  { region: "Nakuru", cases: 160 },
  { region: "Eldoret", cases: 120 },
];

const stats = [
  { label: "Active Signals", value: "1,247", change: "+12%", up: true, icon: Activity },
  { label: "Reports Today", value: "389", change: "+24%", up: true, icon: Users },
  { label: "Active Alerts", value: "7", change: "+3", up: true, icon: AlertTriangle },
  { label: "Avg Risk Score", value: "6.4", change: "-0.8", up: false, icon: Thermometer },
];

const DashboardSection = () => {
  return (
    <section id="dashboard" className="py-20">
      <div className="container space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">
            Intelligence <span className="text-gradient-primary">Dashboard</span>
          </h2>
          <p className="text-muted-foreground">Real-time health surveillance across all monitored regions.</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, change, up, icon: Icon }) => (
            <Card key={label} className="bg-gradient-card border-border shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className={`text-xs font-mono font-medium flex items-center gap-0.5 ${up ? "text-success" : "text-primary"}`}>
                    {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {change}
                  </span>
                </div>
                <div className="text-2xl font-bold font-mono">{value}</div>
                <div className="text-xs text-muted-foreground mt-1">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 bg-gradient-card border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">Symptom Clusters — 7 Day Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorResp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(187 80% 48%)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(187 80% 48%)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorGastro" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(38 92% 50%)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(38 92% 50%)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorMalaria" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(142 70% 45%)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(142 70% 45%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 18%)" />
                    <XAxis dataKey="day" tick={{ fill: "hsl(215 20% 55%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "hsl(215 20% 55%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(222 44% 9%)",
                        border: "1px solid hsl(222 30% 18%)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area type="monotone" dataKey="respiratory" stroke="hsl(187 80% 48%)" fill="url(#colorResp)" strokeWidth={2} />
                    <Area type="monotone" dataKey="gastrointestinal" stroke="hsl(38 92% 50%)" fill="url(#colorGastro)" strokeWidth={2} />
                    <Area type="monotone" dataKey="malaria" stroke="hsl(142 70% 45%)" fill="url(#colorMalaria)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-6 mt-4 text-xs">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Respiratory</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warning" />Gastrointestinal</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" />Malaria</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">Top Regions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 18%)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="region" tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(222 44% 9%)",
                        border: "1px solid hsl(222 30% 18%)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="cases" fill="hsl(187 80% 48%)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Environmental row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Rainfall", value: "Heavy", icon: Droplets, status: "warning" },
            { label: "Temperature", value: "32°C", icon: Thermometer, status: "normal" },
            { label: "Humidity", value: "89%", icon: Wind, status: "warning" },
            { label: "Flood Risk", value: "High", icon: AlertTriangle, status: "danger" },
          ].map(({ label, value, icon: Icon, status }) => (
            <Card key={label} className="bg-gradient-card border-border shadow-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                  status === "danger" ? "bg-destructive/10" : status === "warning" ? "bg-warning/10" : "bg-primary/10"
                }`}>
                  <Icon className={`h-5 w-5 ${
                    status === "danger" ? "text-destructive" : status === "warning" ? "text-warning" : "text-primary"
                  }`} />
                </div>
                <div>
                  <div className="text-sm font-semibold font-mono">{value}</div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DashboardSection;
