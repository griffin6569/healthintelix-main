import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Shield, ShieldCheck, MapPin, Calendar, AlertTriangle, Search,
  FileText, ArrowRight, TrendingUp, Activity, Clock, Filter,
  ExternalLink, CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

type Report = {
  id: string;
  title: string;
  affected_location: string | null;
  disease_or_event: string | null;
  severity_level: string;
  ai_summary: string | null;
  public_summary: string | null;
  audience: string;
  source_count: number;
  confidence_rating: string | null;
  created_at: string;
  updated_at: string;
  verified_at: string | null;
  latitude: number | null;
  longitude: number | null;
  recommended_interpretation: string | null;
  timeline: string | null;
  sources_used: string[] | null;
  status: string;
};

const severityConfig: Record<string, { color: string; icon: typeof AlertTriangle }> = {
  critical: { color: "bg-destructive text-destructive-foreground", icon: AlertTriangle },
  high: { color: "bg-warning text-warning-foreground", icon: AlertTriangle },
  medium: { color: "bg-primary/20 text-primary", icon: Activity },
  low: { color: "bg-success/20 text-success", icon: Shield },
};

const Intelligence = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    fetchReports();
    const channel = supabase
      .channel("verified-reports")
      .on("postgres_changes", { event: "*", schema: "public", table: "intelligence_reports" }, () => fetchReports())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchReports = async () => {
    // Users only see verified reports with audience = public or both
    const { data, error } = await supabase
      .from("intelligence_reports")
      .select("*")
      .eq("status", "verified")
      .in("audience", ["public", "both"])
      .order("verified_at", { ascending: false });

    if (error) {
      toast.error("Failed to load reports");
    } else {
      setReports((data as Report[]) || []);
    }
    setLoading(false);
  };

  const filtered = reports.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.affected_location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.disease_or_event?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === "all" || r.severity_level === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  // Public users should only see the citizen-facing version of approved reports.
  const getDisplaySummary = (report: Report) =>
    report.public_summary || "A public summary will appear here once it has been approved for citizen viewing.";

  const stats = {
    total: reports.length,
    critical: reports.filter((r) => r.severity_level === "critical").length,
    high: reports.filter((r) => r.severity_level === "high").length,
    regions: new Set(reports.map((r) => r.affected_location).filter(Boolean)).size,
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="container space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h1 className="text-3xl font-bold">
                Verified Health <span className="text-gradient-primary">Intelligence</span>
              </h1>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Admin-verified public health intelligence reports written in plain language for everyone.
              All reports are reviewed and confirmed before publication.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Verified Reports", value: stats.total, icon: FileText, color: "text-primary" },
              { label: "Critical Alerts", value: stats.critical, icon: AlertTriangle, color: "text-destructive" },
              { label: "High Severity", value: stats.high, icon: TrendingUp, color: "text-warning" },
              { label: "Regions Affected", value: stats.regions, icon: MapPin, color: "text-accent-foreground" },
            ].map((stat) => (
              <Card key={stat.label} className="bg-gradient-card border-border shadow-card">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-secondary ${stat.color}`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold font-mono">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by disease, location, or title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-secondary border-border" />
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-[180px] bg-secondary border-border">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Report Detail Modal */}
          {selectedReport && (
            <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4 overflow-y-auto">
              <Card className="w-full max-w-3xl bg-card border-border shadow-card mb-10">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={severityConfig[selectedReport.severity_level]?.color || "bg-secondary"}>
                          {selectedReport.severity_level.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-success border-success/30 gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Verified by Admin
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{selectedReport.title}</CardTitle>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>✕</Button>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    {selectedReport.affected_location && (
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {selectedReport.affected_location}</span>
                    )}
                    {selectedReport.disease_or_event && (
                      <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {selectedReport.disease_or_event}</span>
                    )}
                    {selectedReport.verified_at && (
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Verified: {new Date(selectedReport.verified_at).toLocaleDateString()}</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <h3 className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" /> Citizen Overview
                    </h3>
                    <p className="text-sm text-foreground leading-relaxed">
                      {selectedReport.public_summary || "A public summary has not been attached to this report yet."}
                    </p>
                  </div>

                  {selectedReport.recommended_interpretation && (
                    <div className="p-3 bg-secondary/50 border border-border rounded-lg">
                      <h3 className="text-xs font-semibold text-muted-foreground mb-1">Precautions and Guidance</h3>
                      <p className="text-sm text-muted-foreground">{selectedReport.recommended_interpretation}</p>
                    </div>
                  )}

                  {selectedReport.timeline && (
                    <div>
                      <h3 className="text-sm font-semibold mb-1 flex items-center gap-1"><Calendar className="h-3 w-3" /> Timeline</h3>
                      <p className="text-sm text-muted-foreground">{selectedReport.timeline}</p>
                    </div>
                  )}

                  {selectedReport.sources_used && selectedReport.sources_used.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Trusted Sources ({selectedReport.source_count})</h3>
                      <div className="space-y-1">
                        {selectedReport.sources_used.map((src, i) => (
                          <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-primary hover:underline truncate">
                            <ExternalLink className="h-3 w-3 shrink-0" /> {src}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-muted-foreground">
                    <span>Confidence: {selectedReport.confidence_rating}</span>
                    <span>Last updated: {new Date(selectedReport.updated_at).toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Reports Feed */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Activity className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <Card className="bg-gradient-card border-border shadow-card">
              <CardContent className="py-16 text-center">
                <ShieldCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">No Verified Reports</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {searchQuery || severityFilter !== "all"
                    ? "No reports match your filters. Try adjusting your search."
                    : "No verified health intelligence reports are available yet."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filtered.map((report) => {
                const sev = severityConfig[report.severity_level] || severityConfig.low;
                const preview = getDisplaySummary(report);
                return (
                  <Card key={report.id} className="bg-gradient-card border-border shadow-card hover:border-primary/30 transition-colors cursor-pointer" onClick={() => setSelectedReport(report)}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className={sev.color}>{report.severity_level.toUpperCase()}</Badge>
                            <Badge variant="outline" className="text-success border-success/30 gap-1 text-[10px]">
                              <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-sm line-clamp-1">{report.title}</h3>
                          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                            {report.affected_location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {report.affected_location}</span>}
                            {report.disease_or_event && <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {report.disease_or_event}</span>}
                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(report.verified_at || report.updated_at).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1"><FileText className="h-3 w-3" /> {report.source_count} sources</span>
                          </div>
                          {preview && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{preview}</p>
                          )}
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Intelligence;
