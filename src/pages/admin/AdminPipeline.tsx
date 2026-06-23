import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Zap, Activity, Loader2, Send, Plus, Play, Square, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const PIPELINE_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

const AdminPipeline = () => {
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [lastRunTime, setLastRunTime] = useState<string | null>(null);
  const [autoRunEnabled, setAutoRunEnabled] = useState(() => {
    return localStorage.getItem("hix_pipeline_autorun") === "true";
  });
  const [nextRunIn, setNextRunIn] = useState<number | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [manualIngesting, setManualIngesting] = useState(false);
  const [manual, setManual] = useState({ title: "", url: "", content: "", location: "", disease: "" });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const nextRunTimeRef = useRef<number | null>(null);

  const runPipeline = async (action: string, silent = false) => {
    setPipelineRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("intelligence-pipeline", { body: { action } });
      if (error) throw error;
      setLastResult(data);
      setLastRunTime(new Date().toLocaleTimeString());
      if (!silent) toast.success(`Pipeline "${action}" completed`, { description: `Ingested: ${data?.ingested || 0}, Extracted: ${data?.extracted || 0}, Clustered: ${data?.clustered || 0}, Generated: ${data?.generated || 0}` });
    } catch (e: any) {
      if (!silent) toast.error("Pipeline failed", { description: e.message });
    } finally {
      setPipelineRunning(false);
    }
  };

  const startAutoRun = () => {
    setAutoRunEnabled(true);
    localStorage.setItem("hix_pipeline_autorun", "true");
    toast.success("Auto-run enabled", { description: "Pipeline will run every 10 minutes" });
    // Run immediately, then schedule
    runPipeline("full_pipeline", true);
    scheduleNextRun();
  };

  const stopAutoRun = () => {
    setAutoRunEnabled(false);
    localStorage.removeItem("hix_pipeline_autorun");
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    intervalRef.current = null;
    nextRunTimeRef.current = null;
    setNextRunIn(null);
    toast.info("Auto-run disabled");
  };

  const scheduleNextRun = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    nextRunTimeRef.current = Date.now() + PIPELINE_INTERVAL_MS;

    intervalRef.current = setInterval(() => {
      runPipeline("full_pipeline", true);
      nextRunTimeRef.current = Date.now() + PIPELINE_INTERVAL_MS;
    }, PIPELINE_INTERVAL_MS);

    countdownRef.current = setInterval(() => {
      if (nextRunTimeRef.current) {
        const remaining = Math.max(0, Math.round((nextRunTimeRef.current - Date.now()) / 1000));
        setNextRunIn(remaining);
      }
    }, 1000);
  };

  useEffect(() => {
    if (autoRunEnabled) {
      scheduleNextRun();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  const ingestManual = async () => {
    if (!manual.title && !manual.content) return;
    setManualIngesting(true);
    try {
      const { data, error } = await supabase.functions.invoke("intelligence-pipeline", {
        body: { action: "ingest_manual", ...manual },
      });
      if (error) throw error;
      toast.success("Article ingested. Run 'Extract' to process it.");
      setManual({ title: "", url: "", content: "", location: "", disease: "" });
      setShowManual(false);
    } catch (e: any) {
      toast.error("Failed to ingest article", { description: e.message });
    } finally {
      setManualIngesting(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Intelligence Pipeline</h2>

      {/* Auto-Run Control */}
      <Card className={`border-border shadow-card ${autoRunEnabled ? "bg-success/5 border-success/30" : "bg-gradient-card"}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              {autoRunEnabled ? (
                <div className="h-10 w-10 rounded-full bg-success/20 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-success animate-pulse" />
                </div>
              ) : (
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold">Auto-Run Pipeline</h4>
                  <Badge variant={autoRunEnabled ? "default" : "secondary"} className={autoRunEnabled ? "bg-success text-success-foreground" : ""}>
                    {autoRunEnabled ? "ACTIVE" : "STOPPED"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {autoRunEnabled
                    ? `Running every 10 min · Next run in ${nextRunIn !== null ? formatCountdown(nextRunIn) : "..."} ${lastRunTime ? `· Last: ${lastRunTime}` : ""}`
                    : "Enable to automatically fetch, extract, cluster, and generate draft reports."}
                </p>
              </div>
            </div>
            <div>
              {autoRunEnabled ? (
                <Button variant="outline" onClick={stopAutoRun} className="text-destructive border-destructive/30 hover:bg-destructive/10">
                  <Square className="h-4 w-4 mr-1" /> Stop
                </Button>
              ) : (
                <Button onClick={startAutoRun} className="bg-success text-success-foreground hover:bg-success/90">
                  <Play className="h-4 w-4 mr-1" /> Start Auto-Run
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Manual Full Pipeline */}
      <Card className="bg-gradient-card border-border shadow-card border-l-4 border-l-primary">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            <h4 className="font-semibold">Manual Run — Full Pipeline</h4>
          </div>
          <p className="text-sm text-muted-foreground">
            Run the complete pipeline now: Ingest → Extract → Cluster → Generate draft reports.
          </p>
          <Button onClick={() => runPipeline("full_pipeline")} disabled={pipelineRunning} className="bg-primary text-primary-foreground">
            {pipelineRunning ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Zap className="h-4 w-4 mr-1" />}
            Run Full Pipeline
          </Button>
        </CardContent>
      </Card>

      {/* Individual Steps */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {["ingest", "extract", "cluster", "generate"].map((step) => (
          <Card key={step} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-4 text-center space-y-2">
              <h4 className="text-sm font-semibold capitalize">{step}</h4>
              <Button size="sm" variant="outline" onClick={() => runPipeline(step)} disabled={pipelineRunning} className="w-full">
                {pipelineRunning ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Activity className="h-3 w-3 mr-1" />}
                Run
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Last Result */}
      {lastResult && (
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Last Pipeline Result {lastRunTime && <span className="text-muted-foreground font-normal">at {lastRunTime}</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              {[
                { label: "Ingested", value: lastResult.ingested, color: "text-primary" },
                { label: "Extracted", value: lastResult.extracted, color: "text-warning" },
                { label: "Clustered", value: lastResult.clustered, color: "text-success" },
                { label: "Reports", value: lastResult.generated, color: "text-destructive" },
              ].map((stat) => (
                <div key={stat.label} className="text-center p-2 bg-secondary/50 rounded-lg">
                  <div className={`text-lg font-bold font-mono ${stat.color}`}>{stat.value ?? "—"}</div>
                  <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manual Ingestion */}
      <div>
        <Button size="sm" variant="outline" onClick={() => setShowManual(!showManual)}>
          <Plus className="h-4 w-4 mr-1" /> Manual Article Ingestion
        </Button>
      </div>

      {showManual && (
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Manual Article Ingestion</CardTitle>
            <CardDescription className="text-xs">Paste article content directly for processing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Input placeholder="Article title" value={manual.title} onChange={(e) => setManual({ ...manual, title: e.target.value })} className="bg-secondary border-border text-sm" />
              <Input placeholder="Source URL (optional)" value={manual.url} onChange={(e) => setManual({ ...manual, url: e.target.value })} className="bg-secondary border-border text-sm" />
              <Input placeholder="Location mentioned" value={manual.location} onChange={(e) => setManual({ ...manual, location: e.target.value })} className="bg-secondary border-border text-sm" />
              <Input placeholder="Disease/condition" value={manual.disease} onChange={(e) => setManual({ ...manual, disease: e.target.value })} className="bg-secondary border-border text-sm" />
            </div>
            <Textarea placeholder="Paste article content here..." value={manual.content} onChange={(e) => setManual({ ...manual, content: e.target.value })} className="bg-secondary border-border text-sm min-h-[100px]" />
            <div className="flex gap-2">
              <Button size="sm" onClick={ingestManual} disabled={manualIngesting}>
                {manualIngesting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Send className="h-4 w-4 mr-1" />}
                Ingest
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowManual(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminPipeline;
