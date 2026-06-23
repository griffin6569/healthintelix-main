import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Globe, AlertTriangle, RefreshCw, Plus, Bell } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EA_COUNTRIES = ["Kenya", "Uganda", "Tanzania", "Rwanda", "Burundi", "South Sudan", "Ethiopia", "Somalia", "DRC"];

export default function AdminCrossBorder() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", disease: "", origin_country: "Kenya",
    affected_countries: [] as string[], severity: "medium", case_count: 0,
    fatality_count: 0, source: "",
  });

  const { data: alerts, refetch } = useQuery({
    queryKey: ["cross-border-alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cross_border_alerts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel("cross-border-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "cross_border_alerts" }, (payload) => {
        toast.warning(`New Cross-Border Alert: ${payload.new.title}`, { duration: 10000 });
        refetch();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [refetch]);

  const handleAdd = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("cross_border_alerts").insert({
      ...form,
      created_by: session?.user?.id,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("Cross-border alert created");
      setDialogOpen(false);
      setForm({ title: "", description: "", disease: "", origin_country: "Kenya", affected_countries: [], severity: "medium", case_count: 0, fatality_count: 0, source: "" });
      refetch();
    }
  };

  const seedDemo = async () => {
    const demoAlerts = [
      { title: "Cholera Outbreak Crosses Kenya-Tanzania Border", description: "Cases originating in Tarime district, Tanzania have been confirmed in Migori County, Kenya. 47 cases and 3 deaths reported across border.", disease: "Cholera", origin_country: "Tanzania", affected_countries: ["Kenya", "Tanzania"], severity: "high", case_count: 47, fatality_count: 3, source: "WHO AFRO" },
      { title: "Rift Valley Fever Alert - Uganda/Kenya", description: "Livestock deaths and human cases reported in Karamoja (Uganda) and Turkana (Kenya). Cross-border livestock movement identified as key vector.", disease: "Rift Valley Fever", origin_country: "Uganda", affected_countries: ["Uganda", "Kenya"], severity: "high", case_count: 23, fatality_count: 5, source: "FAO/OIE" },
      { title: "Measles Surge in Refugee Camps - Rwanda/DRC Border", description: "Unvaccinated populations in Mahama camp showing measles clusters. Risk of spread to Bukavu, DRC.", disease: "Measles", origin_country: "Rwanda", affected_countries: ["Rwanda", "DRC"], severity: "medium", case_count: 89, fatality_count: 2, source: "UNHCR Health" },
      { title: "Marburg Virus Suspected - Tanzania", description: "Two suspected cases of Marburg virus in Kagera region. Contact tracing initiated across Rwanda and Uganda borders.", disease: "Marburg Virus", origin_country: "Tanzania", affected_countries: ["Tanzania", "Rwanda", "Uganda"], severity: "critical", case_count: 2, fatality_count: 1, source: "Tanzania MoH" },
    ];
    for (const alert of demoAlerts) {
      await supabase.from("cross_border_alerts").insert(alert);
    }
    toast.success("Demo cross-border alerts loaded");
    refetch();
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from("cross_border_alerts").update({ is_active: !current }).eq("id", id);
    refetch();
  };

  const activeAlerts = alerts?.filter((a) => a.is_active).length ?? 0;
  const criticalAlerts = alerts?.filter((a) => a.severity === "critical" && a.is_active).length ?? 0;
  const totalCases = alerts?.reduce((sum, a) => sum + (a.case_count ?? 0), 0) ?? 0;
  const countriesAffected = new Set(alerts?.flatMap((a) => a.affected_countries || []) ?? []).size;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cross-Border Alert System</h1>
          <p className="text-muted-foreground text-sm">Real-time disease intelligence across East African borders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={seedDemo}><RefreshCw className="h-4 w-4 mr-2" /> Load Demo</Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> New Alert</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Create Cross-Border Alert</DialogTitle></DialogHeader>
              <div className="grid gap-3">
                <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Disease</Label><Input value={form.disease} onChange={(e) => setForm({ ...form, disease: e.target.value })} /></div>
                  <div><Label>Origin Country</Label>
                    <Select value={form.origin_country} onValueChange={(v) => setForm({ ...form, origin_country: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{EA_COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Severity</Label>
                    <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Cases</Label><Input type="number" value={form.case_count} onChange={(e) => setForm({ ...form, case_count: Number(e.target.value) })} /></div>
                  <div><Label>Fatalities</Label><Input type="number" value={form.fatality_count} onChange={(e) => setForm({ ...form, fatality_count: Number(e.target.value) })} /></div>
                </div>
                <div><Label>Source</Label><Input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="e.g. WHO AFRO, MoH" /></div>
                <Button onClick={handleAdd}>Create Alert</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4 flex items-center gap-3"><Bell className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{activeAlerts}</p><p className="text-xs text-muted-foreground">Active Alerts</p></div></CardContent></Card>
        <Card className="border-destructive/30"><CardContent className="pt-4 flex items-center gap-3"><AlertTriangle className="h-8 w-8 text-destructive" /><div><p className="text-2xl font-bold text-destructive">{criticalAlerts}</p><p className="text-xs text-muted-foreground">Critical</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><Globe className="h-8 w-8 text-blue-500" /><div><p className="text-2xl font-bold">{countriesAffected}</p><p className="text-xs text-muted-foreground">Countries Affected</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><div className="h-8 w-8 rounded-full bg-orange-500/20 flex items-center justify-center"><span className="text-orange-600 font-bold text-sm">#</span></div><div><p className="text-2xl font-bold">{totalCases}</p><p className="text-xs text-muted-foreground">Total Cases Reported</p></div></CardContent></Card>
      </div>

      {/* Alerts Table */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Cross-Border Alerts</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alert</TableHead>
                <TableHead>Disease</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead>Affected</TableHead>
                <TableHead>Cases</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts?.map((alert) => (
                <TableRow key={alert.id}>
                  <TableCell>
                    <div><span className="font-medium text-sm">{alert.title}</span><br /><span className="text-[10px] text-muted-foreground line-clamp-2">{alert.description}</span></div>
                  </TableCell>
                  <TableCell><Badge variant="outline">{alert.disease}</Badge></TableCell>
                  <TableCell className="text-sm">{alert.origin_country}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(alert.affected_countries || []).map((c: string) => (
                        <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{alert.case_count} cases<br /><span className="text-destructive text-[10px]">{alert.fatality_count} deaths</span></div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={alert.severity === "critical" ? "destructive" : alert.severity === "high" ? "default" : "secondary"}>
                      {alert.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{alert.source}</TableCell>
                  <TableCell>
                    <Button size="sm" variant={alert.is_active ? "default" : "outline"} className="text-[10px] h-6" onClick={() => toggleActive(alert.id, alert.is_active)}>
                      {alert.is_active ? "Active" : "Resolved"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!alerts || alerts.length === 0) && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No cross-border alerts. Click "Load Demo" or "New Alert".</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
