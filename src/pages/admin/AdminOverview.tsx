import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, AlertTriangle, Users, TrendingUp, MapPin, Calendar } from "lucide-react";

const AdminOverview = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      const [r, a, p] = await Promise.all([
        supabase.from("symptom_reports").select("*").order("created_at", { ascending: false }),
        supabase.from("alerts").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      ]);
      if (r.data) setReports(r.data);
      if (a.data) setAlerts(a.data);
      if (p.data) setProfiles(p.data);
      setLoading(false);
    };
    fetchAll();
  }, []);

  if (loading) return <div className="text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Overview</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Reports", value: reports.length, icon: FileText, color: "text-primary" },
          { label: "Active Alerts", value: alerts.filter((a) => a.is_active).length, icon: AlertTriangle, color: "text-warning" },
          { label: "Severe Cases", value: reports.filter((r) => r.severity === "severe").length, icon: TrendingUp, color: "text-destructive" },
          { label: "Users", value: profiles.length, icon: Users, color: "text-success" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold font-mono mt-1">{value}</p>
                </div>
                <Icon className={`h-8 w-8 ${color} opacity-50`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader><CardTitle className="text-base">Recent Reports</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {reports.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-secondary/30">
                <div>
                  <span className="text-muted-foreground">{r.symptoms?.slice(0, 2).join(", ")}</span>
                  {r.symptoms?.length > 2 && <span className="text-muted-foreground/50"> +{r.symptoms.length - 2}</span>}
                </div>
                <Badge variant="outline" className="text-[10px]">{r.severity}</Badge>
              </div>
            ))}
            {reports.length === 0 && <p className="text-sm text-muted-foreground">No reports yet</p>}
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader><CardTitle className="text-base">Active Alerts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {alerts.filter((a) => a.is_active).slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-secondary/30">
                <span className="truncate mr-2">{a.title}</span>
                <Badge className={a.severity === "critical" ? "bg-destructive text-destructive-foreground text-[10px]" : "bg-warning text-warning-foreground text-[10px]"}>
                  {a.severity}
                </Badge>
              </div>
            ))}
            {alerts.filter((a) => a.is_active).length === 0 && <p className="text-sm text-muted-foreground">No active alerts</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminOverview;
