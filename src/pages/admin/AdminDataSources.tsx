import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, RefreshCw, Database, CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";

type DataSource = {
  id: string;
  name: string;
  type: string;
  endpoint_url: string | null;
  auth_type: string;
  is_active: boolean;
  last_synced: string | null;
  records_count: number;
  created_at: string;
};

type SyncLog = {
  id: string;
  source_id: string;
  status: string;
  records_processed: number;
  error_message: string | null;
  created_at: string;
};

const AdminDataSources = () => {
  const [sources, setSources] = useState<DataSource[]>([]);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [syncAllLoading, setSyncAllLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newSource, setNewSource] = useState({ name: "", type: "api", endpoint_url: "", auth_type: "none" });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [{ data: src }, { data: lg }] = await Promise.all([
      supabase.from("external_data_sources").select("*").order("name"),
      supabase.from("external_sync_logs").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    if (src) setSources(src as DataSource[]);
    if (lg) setLogs(lg as SyncLog[]);
  };

  const addSource = async () => {
    if (!newSource.name) return;
    const { error } = await supabase.from("external_data_sources").insert(newSource);
    if (error) { toast.error("Failed to add source"); return; }
    toast.success("Source added");
    setNewSource({ name: "", type: "api", endpoint_url: "", auth_type: "none" });
    setShowAdd(false);
    fetchData();
  };

  const triggerSync = async (sourceId?: string, sourceType?: string) => {
    const loadingKey = sourceId ?? "all";
    if (sourceId) setSyncing(sourceId); else setSyncAllLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("sync-infrastructure", {
        body: { source_id: sourceId, source_type: sourceType ?? "all" },
      });
      if (error) throw error;
      toast.success(`Sync complete: ${data?.results?.reduce((a: number, r: any) => a + r.processed, 0) ?? 0} records processed`);
      fetchData();
    } catch (err: any) {
      toast.error("Sync failed: " + (err.message ?? "Unknown error"));
    } finally {
      setSyncing(null);
      setSyncAllLoading(false);
    }
  };

  const toggleSource = async (id: string, active: boolean) => {
    await supabase.from("external_data_sources").update({ is_active: !active }).eq("id", id);
    fetchData();
  };

  const totalRecords = sources.reduce((a, s) => a + (s.records_count ?? 0), 0);
  const lastSync = sources.filter(s => s.last_synced).sort((a, b) => new Date(b.last_synced!).getTime() - new Date(a.last_synced!).getTime())[0]?.last_synced;
  const failedLogs = logs.filter(l => l.status === "failed").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">External Data Sources</h2>
          <p className="text-sm text-muted-foreground">Manage government infrastructure data integrations</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setShowAdd(!showAdd)}>
            <Plus className="h-4 w-4 mr-1" /> Add Source
          </Button>
          <Button size="sm" onClick={() => triggerSync()} disabled={syncAllLoading}>
            {syncAllLoading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
            Sync All
          </Button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Sources</p>
            <p className="text-2xl font-bold">{sources.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Records</p>
            <p className="text-2xl font-bold">{totalRecords}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Last Sync</p>
            <p className="text-sm font-semibold">{lastSync ? new Date(lastSync).toLocaleString() : "Never"}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Failed Syncs</p>
            <p className="text-2xl font-bold text-destructive">{failedLogs}</p>
          </CardContent>
        </Card>
      </div>

      {/* Add source form */}
      {showAdd && (
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-3"><CardTitle className="text-sm">Add External Data Source</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Input placeholder="Source name" value={newSource.name} onChange={(e) => setNewSource({ ...newSource, name: e.target.value })} className="bg-secondary border-border text-sm" />
              <Input placeholder="Endpoint URL" value={newSource.endpoint_url} onChange={(e) => setNewSource({ ...newSource, endpoint_url: e.target.value })} className="bg-secondary border-border text-sm" />
              <Select value={newSource.type} onValueChange={(v) => setNewSource({ ...newSource, type: v })}>
                <SelectTrigger className="bg-secondary border-border text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="api">API</SelectItem>
                  <SelectItem value="file">File Upload</SelectItem>
                  <SelectItem value="geojson">GeoJSON</SelectItem>
                </SelectContent>
              </Select>
              <Select value={newSource.auth_type} onValueChange={(v) => setNewSource({ ...newSource, auth_type: v })}>
                <SelectTrigger className="bg-secondary border-border text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Auth</SelectItem>
                  <SelectItem value="api_key">API Key</SelectItem>
                  <SelectItem value="bearer">Bearer Token</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addSource}><Plus className="h-4 w-4 mr-1" /> Add</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sources table */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader className="pb-3"><CardTitle className="text-sm">Connected Sources</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Auth</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Synced</TableHead>
                <TableHead>Records</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sources.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell><Badge variant="outline" className="text-[10px]">{s.type}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className="text-[10px]">{s.auth_type}</Badge></TableCell>
                  <TableCell>
                    {s.is_active ? (
                      <Badge className="bg-success/20 text-success text-[10px]">Active</Badge>
                    ) : (
                      <Badge variant="outline" className="text-destructive text-[10px]">Disabled</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {s.last_synced ? new Date(s.last_synced).toLocaleString() : "Never"}
                  </TableCell>
                  <TableCell>{s.records_count ?? 0}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="outline" size="sm" onClick={() => triggerSync(s.id)} disabled={syncing === s.id}>
                        {syncing === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => toggleSource(s.id, s.is_active)}>
                        {s.is_active ? "Disable" : "Enable"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {sources.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No external data sources configured. Click "Add Source" or "Sync All" to get started with demo data.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Sync Logs */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader className="pb-3"><CardTitle className="text-sm">Sync History</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Error</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.slice(0, 20).map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs">{new Date(log.created_at).toLocaleString()}</TableCell>
                  <TableCell>
                    {log.status === "success" ? (
                      <div className="flex items-center gap-1 text-success text-xs"><CheckCircle2 className="h-3 w-3" /> Success</div>
                    ) : (
                      <div className="flex items-center gap-1 text-destructive text-xs"><XCircle className="h-3 w-3" /> Failed</div>
                    )}
                  </TableCell>
                  <TableCell>{log.records_processed}</TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">{log.error_message ?? "—"}</TableCell>
                </TableRow>
              ))}
              {logs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">No sync history yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDataSources;
