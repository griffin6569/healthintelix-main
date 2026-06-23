import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ShieldCheck, ShieldAlert, ShieldX, MapPin, Calendar, Activity,
  CheckCircle2, XCircle, RefreshCw, Edit, Eye, ExternalLink, Clock,
  Users, Building2, Globe2,
} from "lucide-react";
import { toast } from "sonner";

type Report = {
  id: string; title: string; affected_location: string | null;
  disease_or_event: string | null; severity_level: string;
  ai_summary: string | null; source_count: number;
  confidence_rating: string | null; created_at: string;
  updated_at: string; verified_at: string | null;
  verified_by: string | null; admin_notes: string | null;
  recommended_interpretation: string | null; timeline: string | null;
  sources_used: string[] | null; status: string; cluster_id: string | null;
  audience: string; public_summary: string | null;
};

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  pending_verification: "bg-warning/20 text-warning",
  verified: "bg-success/20 text-success",
  rejected: "bg-destructive/20 text-destructive",
  archived: "bg-secondary text-secondary-foreground",
};

const audienceLabels: Record<string, { label: string; icon: typeof Globe2 }> = {
  public: { label: "Citizen Report", icon: Globe2 },
  ministry: { label: "Ministry / NGO", icon: Building2 },
  both: { label: "Citizen + Ministry / NGO", icon: Users },
};

const AdminIntelligence = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [editedSummary, setEditedSummary] = useState("");
  const [publicSummary, setPublicSummary] = useState("");
  const [audience, setAudience] = useState("public");
  const [isEditing, setIsEditing] = useState(false);
  const [generatingPublicSummary, setGeneratingPublicSummary] = useState(false);

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    const { data } = await supabase
      .from("intelligence_reports")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setReports(data as Report[]);
    setLoading(false);
  };

  const generatePublicSummary = async () => {
    if (!selectedReport?.ai_summary) return;
    setGeneratingPublicSummary(true);
    try {
      const { data, error } = await supabase.functions.invoke("intelligence-pipeline", {
        body: {
          action: "generate_public_summary",
          summary: selectedReport.ai_summary,
          title: selectedReport.title,
          location: selectedReport.affected_location,
          disease: selectedReport.disease_or_event,
        },
      });
      if (error) throw error;
      if (data?.public_summary) {
        setPublicSummary(data.public_summary);
        toast.success("Public-friendly summary generated");
      }
    } catch (e: any) {
      toast.error("Failed to generate summary", { description: e.message });
    } finally {
      setGeneratingPublicSummary(false);
    }
  };

  const updateReportStatus = async (reportId: string, newStatus: string, action: string) => {
    if ((audience === "public" || audience === "both") && !publicSummary.trim()) {
      toast.error("Public-facing reports must include the citizen summary before approval.");
      return;
    }

    const updates: any = {
      status: newStatus, admin_notes: adminNotes || null,
      updated_at: new Date().toISOString(),
      audience,
      public_summary: publicSummary || null,
    };
    if (newStatus === "verified") {
      updates.verified_by = user?.id;
      updates.verified_at = new Date().toISOString();
    }
    if (isEditing && editedSummary) updates.ai_summary = editedSummary;

    const { error } = await supabase.from("intelligence_reports").update(updates).eq("id", reportId);
    if (error) { toast.error("Failed to update report"); return; }

    await supabase.from("admin_reviews").insert({
      report_id: reportId, admin_id: user?.id || "", action, notes: adminNotes || null,
    });
    await supabase.from("report_status_history").insert({
      report_id: reportId, previous_status: selectedReport?.status || null,
      new_status: newStatus, changed_by: user?.id || null,
    });

    toast.success(`Report ${action === "approve" ? "verified" : action === "reject" ? "rejected" : "updated"}`);
    resetSelection();
    fetchReports();
  };

  const resetSelection = () => {
    setSelectedReport(null);
    setAdminNotes("");
    setEditedSummary("");
    setPublicSummary("");
    setAudience("public");
    setIsEditing(false);
  };

  const selectReport = (report: Report) => {
    setSelectedReport(report);
    setAdminNotes(report.admin_notes || "");
    setPublicSummary(report.public_summary || "");
    setAudience(report.audience || "public");
  };

  const pending = reports.filter((r) => r.status === "pending_verification" || r.status === "draft");
  const verified = reports.filter((r) => r.status === "verified");
  const rejected = reports.filter((r) => r.status === "rejected");

  if (loading) return <div className="text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary" /> Verification Queue
      </h2>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-gradient-card border-border"><CardContent className="p-3 text-center"><div className="text-xl font-bold text-warning font-mono">{pending.length}</div><div className="text-[10px] text-muted-foreground">Pending</div></CardContent></Card>
        <Card className="bg-gradient-card border-border"><CardContent className="p-3 text-center"><div className="text-xl font-bold text-success font-mono">{verified.length}</div><div className="text-[10px] text-muted-foreground">Verified</div></CardContent></Card>
        <Card className="bg-gradient-card border-border"><CardContent className="p-3 text-center"><div className="text-xl font-bold text-destructive font-mono">{rejected.length}</div><div className="text-[10px] text-muted-foreground">Rejected</div></CardContent></Card>
      </div>

      {/* Review Panel */}
      {selectedReport && (
        <Card className="bg-card border-primary/30 shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <Badge className={statusColors[selectedReport.status]}>{selectedReport.status.replace("_", " ").toUpperCase()}</Badge>
                <CardTitle className="text-lg">{selectedReport.title}</CardTitle>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  {selectedReport.affected_location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {selectedReport.affected_location}</span>}
                  {selectedReport.disease_or_event && <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {selectedReport.disease_or_event}</span>}
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(selectedReport.created_at).toLocaleString()}</span>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={resetSelection}>✕</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedReport.recommended_interpretation && (
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <h4 className="text-xs font-semibold text-primary mb-1">AI Interpretation</h4>
                <p className="text-xs text-muted-foreground">{selectedReport.recommended_interpretation}</p>
              </div>
            )}

            {/* Full Report Summary */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold">Full Report (Technical)</h4>
                <Button variant="ghost" size="sm" onClick={() => { setIsEditing(!isEditing); setEditedSummary(selectedReport.ai_summary || ""); }}>
                  <Edit className="h-3 w-3 mr-1" /> {isEditing ? "Cancel Edit" : "Edit"}
                </Button>
              </div>
              {isEditing ? (
                <Textarea value={editedSummary} onChange={(e) => setEditedSummary(e.target.value)} className="bg-secondary border-border text-sm min-h-[200px] font-mono" />
              ) : (
                <div className="text-xs text-muted-foreground whitespace-pre-wrap bg-secondary/50 p-3 rounded-lg max-h-[300px] overflow-y-auto">
                  {selectedReport.ai_summary || "No summary generated."}
                </div>
              )}
            </div>

            {/* Audience Selection */}
            <div className="p-4 bg-secondary/50 border border-border rounded-lg space-y-3">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Target Audience & Distribution
              </h4>
              <Select value={audience} onValueChange={setAudience}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">
                    <span className="flex items-center gap-2"><Globe2 className="h-3 w-3" /> General Public — simplified, easy to understand</span>
                  </SelectItem>
                  <SelectItem value="ministry">
                    <span className="flex items-center gap-2"><Building2 className="h-3 w-3" /> Ministry / Officials — full technical detail</span>
                  </SelectItem>
                  <SelectItem value="both">
                    <span className="flex items-center gap-2"><Users className="h-3 w-3" /> Both — public gets simplified, ministry gets full</span>
                  </SelectItem>
                </SelectContent>
              </Select>

              {(audience === "public" || audience === "both") && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-semibold">Public-Friendly Summary</h5>
                    <Button variant="outline" size="sm" onClick={generatePublicSummary} disabled={generatingPublicSummary} className="text-xs">
                      {generatingPublicSummary ? "Generating..." : "Auto-Generate"}
                    </Button>
                  </div>
                  <Textarea
                    value={publicSummary}
                    onChange={(e) => setPublicSummary(e.target.value)}
                    placeholder="Write a simplified summary that the general public can understand. Avoid jargon. Be clear and reassuring where appropriate."
                    className="bg-secondary border-border text-sm min-h-[100px]"
                  />
                  <p className="text-[10px] text-muted-foreground">This summary will be shown to non-expert users instead of the full technical report.</p>
                </div>
              )}
            </div>

            {selectedReport.sources_used && selectedReport.sources_used.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-1">Sources ({selectedReport.source_count})</h4>
                <div className="space-y-1">
                  {selectedReport.sources_used.map((src, i) => (
                    <a key={i} href={src} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline truncate">
                      <ExternalLink className="h-3 w-3 shrink-0" /> {src}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold mb-1">Admin Notes</h4>
              <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Add verification notes..." className="bg-secondary border-border text-sm min-h-[60px]" />
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
              <Button size="sm" onClick={() => updateReportStatus(selectedReport.id, "verified", "approve")} className="bg-success text-success-foreground hover:bg-success/90">
                <CheckCircle2 className="h-4 w-4 mr-1" /> Approve & Verify
              </Button>
              {isEditing && (
                <Button size="sm" onClick={() => updateReportStatus(selectedReport.id, "verified", "edit_approve")} className="bg-primary text-primary-foreground">
                  <Edit className="h-4 w-4 mr-1" /> Edit & Approve
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => updateReportStatus(selectedReport.id, "rejected", "reject")} className="text-destructive border-destructive/30 hover:bg-destructive/10">
                <XCircle className="h-4 w-4 mr-1" /> Reject
              </Button>
              <Button size="sm" variant="outline" onClick={() => updateReportStatus(selectedReport.id, "draft", "reprocess")}>
                <RefreshCw className="h-4 w-4 mr-1" /> Send Back
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-secondary border border-border">
          <TabsTrigger value="pending" className="text-xs"><ShieldAlert className="h-3 w-3 mr-1" /> Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="verified" className="text-xs"><ShieldCheck className="h-3 w-3 mr-1" /> Verified ({verified.length})</TabsTrigger>
          <TabsTrigger value="rejected" className="text-xs"><ShieldX className="h-3 w-3 mr-1" /> Rejected ({rejected.length})</TabsTrigger>
        </TabsList>
        {["pending", "verified", "rejected"].map((tab) => {
          const list = tab === "pending" ? pending : tab === "verified" ? verified : rejected;
          return (
            <TabsContent key={tab} value={tab} className="space-y-3 mt-4">
              {list.length === 0 ? (
                <Card className="bg-gradient-card border-border"><CardContent className="py-12 text-center text-sm text-muted-foreground">No {tab} reports.</CardContent></Card>
              ) : (
                list.map((report) => (
                  <Card key={report.id} className="bg-gradient-card border-border shadow-card hover:border-primary/30 transition-colors cursor-pointer"
                    onClick={() => selectReport(report)}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className={statusColors[report.status]}>{report.status.replace("_", " ")}</Badge>
                            <Badge variant="outline" className="text-[10px]">{report.severity_level}</Badge>
                            {report.audience && report.audience !== "public" && (
                              <Badge variant="outline" className="text-[10px] gap-1">
                                {report.audience === "ministry" ? <Building2 className="h-2.5 w-2.5" /> : <Users className="h-2.5 w-2.5" />}
                                {audienceLabels[report.audience]?.label || report.audience}
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-sm font-semibold line-clamp-1">{report.title}</h3>
                          <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                            {report.affected_location && <span>{report.affected_location}</span>}
                            {report.disease_or_event && <span>• {report.disease_or_event}</span>}
                            <span>• {new Date(report.created_at).toLocaleDateString()}</span>
                            <span>• {report.source_count} sources</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default AdminIntelligence;
