import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, Radio, Twitter, Globe, Facebook, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

const PLATFORM_ICONS: Record<string, any> = {
  twitter: Twitter,
  news: Globe,
  facebook: Facebook,
};

const SEVERITY_COLORS = ["#10b981", "#eab308", "#f97316", "#ef4444"];

export default function AdminSocialSignals() {
  const [scanning, setScanning] = useState(false);

  const { data: signals, refetch } = useQuery({
    queryKey: ["social-signals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("social_media_signals")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const handleScan = async () => {
    setScanning(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await supabase.functions.invoke("social-signal-scan", {
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      if (resp.error) throw resp.error;
      toast.success(`Detected ${resp.data.signals_detected} signals, stored ${resp.data.signals_stored}`);
      refetch();
    } catch (e: any) {
      toast.error(e.message || "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const handleVerify = async (id: string, verified: boolean) => {
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("social_media_signals").update({
      is_verified: verified,
      verified_by: session?.user?.id,
    }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(verified ? "Signal verified" : "Signal dismissed");
      refetch();
    }
  };

  // Analytics
  const diseaseDistribution = signals?.reduce((acc: any[], s) => {
    const d = s.detected_disease || "Unknown";
    const existing = acc.find((e) => e.name === d);
    if (existing) existing.value++;
    else acc.push({ name: d, value: 1 });
    return acc;
  }, []) ?? [];

  const locationDistribution = signals?.reduce((acc: any[], s) => {
    const l = s.detected_location || "Unknown";
    const existing = acc.find((e) => e.location === l);
    if (existing) existing.count++;
    else acc.push({ location: l, count: 1 });
    return acc;
  }, [])?.sort((a: any, b: any) => b.count - a.count)?.slice(0, 8) ?? [];

  const COLORS = ["hsl(var(--primary))", "#f97316", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#eab308", "#ef4444"];

  const unverified = signals?.filter((s) => !s.is_verified).length ?? 0;
  const highSeverity = signals?.filter((s) => s.severity_score >= 75).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Social Media Signal Detection</h1>
          <p className="text-muted-foreground text-sm">AI-powered health signal monitoring across social platforms and news</p>
        </div>
        <Button onClick={handleScan} disabled={scanning}>
          <RefreshCw className={`h-4 w-4 mr-2 ${scanning ? "animate-spin" : ""}`} />
          Run Signal Scan
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Radio className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{signals?.length ?? 0}</p>
              <p className="text-xs text-muted-foreground">Total Signals</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <XCircle className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{unverified}</p>
              <p className="text-xs text-muted-foreground">Unverified</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-destructive/20 flex items-center justify-center">
              <span className="text-destructive font-bold text-sm">!</span>
            </div>
            <div>
              <p className="text-2xl font-bold">{highSeverity}</p>
              <p className="text-xs text-muted-foreground">High Severity</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Globe className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{diseaseDistribution.length}</p>
              <p className="text-xs text-muted-foreground">Diseases Detected</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {signals && signals.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Disease Distribution</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={diseaseDistribution} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                    {diseaseDistribution.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Signals by Location</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={locationDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="location" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Signals Table */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Detected Signals</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Platform</TableHead>
                <TableHead>Disease</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {signals?.map((sig) => {
                const Icon = PLATFORM_ICONS[sig.platform] || Globe;
                return (
                  <TableRow key={sig.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5" />
                        <span className="text-xs capitalize">{sig.platform}</span>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{sig.detected_disease}</Badge></TableCell>
                    <TableCell className="text-sm">{sig.detected_location}</TableCell>
                    <TableCell>
                      <Badge variant={sig.severity_score >= 75 ? "destructive" : sig.severity_score >= 50 ? "default" : "secondary"}>
                        {sig.severity_score}/100
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{Number(sig.confidence).toFixed(0)}%</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px]">{sig.language === "sw" ? "Swahili" : "English"}</Badge></TableCell>
                    <TableCell>
                      {sig.is_verified
                        ? <Badge className="bg-green-500/20 text-green-600 text-[10px]">Verified</Badge>
                        : <Badge variant="outline" className="text-yellow-600 text-[10px]">Pending</Badge>
                      }
                    </TableCell>
                    <TableCell>
                      {!sig.is_verified && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => handleVerify(sig.id, true)}>
                            <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => handleVerify(sig.id, false)}>
                            <XCircle className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!signals || signals.length === 0) && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No signals detected yet. Click "Run Signal Scan" to begin.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
