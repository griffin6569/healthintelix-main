import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Shield, FileText, Loader2, Clock, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const APP_NAME = "HealthIntelix";
const APP_TAGLINE = "Health Intelligence & Surveillance Platform";
const CONFIDENTIAL_LINE = `Confidential — ${APP_NAME} Intelligence System`;

// Strip markdown artifacts from AI-generated text for clean PDF rendering
const cleanMarkdown = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/^#{1,6}\s+/gm, "")       // Remove heading markers
    .replace(/\*\*(.+?)\*\*/g, "$1")    // Remove bold markers
    .replace(/\*(.+?)\*/g, "$1")        // Remove italic markers
    .replace(/__(.+?)__/g, "$1")        // Remove underscore bold
    .replace(/_(.+?)_/g, "$1")          // Remove underscore italic
    .replace(/^[-*]\s+/gm, "• ")        // Convert dashes/asterisk bullets to bullet char
    .replace(/```[\s\S]*?```/g, "")     // Remove code blocks
    .replace(/`(.+?)`/g, "$1")          // Remove inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // Links to plain text
    .replace(/\n{3,}/g, "\n\n")         // Collapse excessive newlines
    .trim();
};

const addOfficialHeader = (doc: jsPDF, title: string, subtitle?: string) => {
  const pw = doc.internal.pageSize.getWidth();
  const m = 20;
  // Dark header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pw, 44, "F");
  // Accent line
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 44, pw, 2, "F");
  // App name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(APP_NAME.toUpperCase(), m, 18);
  // Tagline
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(180, 200, 230);
  doc.text(APP_TAGLINE, m, 26);
  // Title
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text(title, m, 36);
  // Date on right
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  doc.text(dateStr, pw - m, 36, { align: "right" });
  if (subtitle) {
    doc.text(subtitle, pw - m, 28, { align: "right" });
  }
};

const addOfficialFooter = (doc: jsPDF, isDraft = false) => {
  const pageCount = doc.internal.pages.length - 1;
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const m = 20;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    // Footer line
    doc.setDrawColor(200, 210, 220);
    doc.line(m, ph - 18, pw - m, ph - 18);
    doc.setFontSize(7);
    doc.setTextColor(130);
    doc.text(isDraft ? `DRAFT — ${CONFIDENTIAL_LINE}` : CONFIDENTIAL_LINE, m, ph - 12);
    doc.text(`Page ${i} of ${pageCount}`, pw - m, ph - 12, { align: "right" });
    doc.text(`Ref: HIX-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`, pw / 2, ph - 12, { align: "center" });
  }
};

const addSectionTitle = (doc: jsPDF, title: string, y: number, color: [number, number, number] = [59, 130, 246]) => {
  const m = 20;
  doc.setFillColor(color[0], color[1], color[2]);
  doc.rect(m, y - 4, 3, 10, "F");
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 41, 59);
  doc.text(title, m + 8, y + 4);
  return y + 14;
};

const AdminExport = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [intelReports, setIntelReports] = useState<any[]>([]);
  const [draftReports, setDraftReports] = useState<any[]>([]);
  const [generating, setGenerating] = useState<string | null>(null);

  const fetchData = () => {
    Promise.all([
      supabase.from("symptom_reports").select("*").order("created_at", { ascending: false }),
      supabase.from("alerts").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*"),
      supabase.from("intelligence_reports").select("*").eq("status", "verified").order("created_at", { ascending: false }),
      supabase.from("intelligence_reports").select("*").in("status", ["draft", "pending_verification"]).order("created_at", { ascending: false }),
    ]).then(([r, a, p, ir, dr]) => {
      if (r.data) setReports(r.data);
      if (a.data) setAlerts(a.data);
      if (p.data) setProfiles(p.data);
      if (ir.data) setIntelReports(ir.data);
      if (dr.data) setDraftReports(dr.data);
    });
  };

  useEffect(() => { fetchData(); }, []);

  const exportExecutiveSummaryPDF = () => {
    setGenerating("executive");
    try {
      const doc = new jsPDF();
      const pw = doc.internal.pageSize.getWidth();
      const m = 20;

      addOfficialHeader(doc, "Executive Intelligence Summary", "For Official Use Only");

      let y = 56;
      const totalReports = reports.length;
      const severeReports = reports.filter((r) => r.severity === "severe").length;
      const activeAlerts = alerts.filter((a) => a.is_active).length;
      const criticalAlerts = alerts.filter((a) => a.severity === "critical" && a.is_active).length;

      // Overview section
      y = addSectionTitle(doc, "Situation Overview", y);

      autoTable(doc, {
        startY: y,
        head: [["Metric", "Value", "Assessment"]],
        body: [
          ["Total Symptom Reports", String(totalReports), totalReports > 50 ? "Elevated" : "Normal"],
          ["Severe Cases", String(severeReports), severeReports > totalReports * 0.2 ? "Concerning" : "Within norms"],
          ["Active Alerts", String(activeAlerts), activeAlerts > 5 ? "High activity" : "Manageable"],
          ["Critical Alerts", String(criticalAlerts), criticalAlerts > 0 ? "REQUIRES ATTENTION" : "None"],
          ["Verified Intelligence", String(intelReports.length), "—"],
          ["Registered Users", String(profiles.length), "—"],
        ],
        margin: { left: m, right: m },
        theme: "grid",
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: "bold", fontSize: 9 },
        styles: { fontSize: 9, cellPadding: 5 },
        alternateRowStyles: { fillColor: [245, 247, 250] },
      });

      y = (doc as any).lastAutoTable.finalY + 14;

      // Active Alerts
      if (activeAlerts > 0) {
        if (y > 220) { doc.addPage(); y = 20; }
        y = addSectionTitle(doc, "Active Health Alerts", y, [220, 120, 20]);

        const alertRows = alerts.filter((a) => a.is_active).map((a) => [
          a.severity?.toUpperCase() || "—",
          a.title || "—",
          a.region || "National",
          `${a.confidence || 0}%`,
          new Date(a.created_at).toLocaleDateString(),
        ]);

        autoTable(doc, {
          startY: y,
          head: [["Severity", "Alert Title", "Region", "Confidence", "Date"]],
          body: alertRows,
          margin: { left: m, right: m },
          theme: "grid",
          headStyles: { fillColor: [220, 120, 20], textColor: 255, fontStyle: "bold", fontSize: 8 },
          styles: { fontSize: 8, cellPadding: 4 },
          alternateRowStyles: { fillColor: [255, 249, 240] },
          didParseCell: (data: any) => {
            if (data.section === "body" && data.column.index === 0) {
              const val = data.cell.raw?.toString().toLowerCase();
              if (val === "critical") { data.cell.styles.textColor = [220, 38, 38]; data.cell.styles.fontStyle = "bold"; }
              else if (val === "high") { data.cell.styles.textColor = [234, 88, 12]; }
            }
          },
        });
        y = (doc as any).lastAutoTable.finalY + 14;
      }

      // Intelligence Reports
      if (intelReports.length > 0) {
        if (y > 220) { doc.addPage(); y = 20; }
        y = addSectionTitle(doc, "Verified Intelligence Reports", y, [22, 163, 74]);

        const intelRows = intelReports.slice(0, 10).map((r) => [
          r.title || "—",
          r.affected_location || "—",
          r.disease_or_event || "—",
          r.severity_level?.toUpperCase() || "—",
          r.audience === "ministry" ? "Ministry" : "Public",
        ]);

        autoTable(doc, {
          startY: y,
          head: [["Report Title", "Location", "Disease/Event", "Severity", "Audience"]],
          body: intelRows,
          margin: { left: m, right: m },
          theme: "grid",
          headStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: "bold", fontSize: 8 },
          styles: { fontSize: 7, cellPadding: 4 },
          alternateRowStyles: { fillColor: [240, 253, 244] },
        });
        y = (doc as any).lastAutoTable.finalY + 14;
      }

      // Symptom Distribution
      if (y > 220) { doc.addPage(); y = 20; }
      y = addSectionTitle(doc, "Symptom Distribution Analysis", y, [99, 102, 241]);

      const symptomCounts: Record<string, number> = {};
      reports.forEach((r) => r.symptoms?.forEach((s: string) => { symptomCounts[s] = (symptomCounts[s] || 0) + 1; }));
      const symptomRows = Object.entries(symptomCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 15)
        .map(([s, c]) => [s, String(c), `${((c / Math.max(totalReports, 1)) * 100).toFixed(1)}%`]);

      if (symptomRows.length > 0) {
        autoTable(doc, {
          startY: y,
          head: [["Symptom", "Reports", "Prevalence"]],
          body: symptomRows,
          margin: { left: m, right: m },
          theme: "grid",
          headStyles: { fillColor: [99, 102, 241], textColor: 255, fontStyle: "bold", fontSize: 9 },
          styles: { fontSize: 9, cellPadding: 4 },
          alternateRowStyles: { fillColor: [238, 242, 255] },
        });
        y = (doc as any).lastAutoTable.finalY + 14;
      }

      // Recommendations
      if (y > 230) { doc.addPage(); y = 20; }
      y = addSectionTitle(doc, "Recommendations & Actions", y, [147, 51, 234]);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(50, 50, 50);

      const recommendations = [
        criticalAlerts > 0 ? "URGENT: Address critical alerts immediately and deploy rapid response teams to affected regions." : "No critical alerts active — maintain standard surveillance protocols and routine monitoring.",
        severeReports > totalReports * 0.2 ? "High proportion of severe cases detected — recommend deploying additional medical resources and escalating to County Health Emergency teams." : "Severity distribution within normal parameters. Continue standard clinical protocols.",
        "Maintain and strengthen community-based surveillance networks and public health reporting channels across all 47 counties.",
        intelReports.length > 0 ? `${intelReports.length} verified intelligence report(s) available — disseminate to relevant stakeholders per audience classification.` : "No verified intelligence reports available — ensure the pipeline is active and sources are being ingested.",
      ];

      recommendations.forEach((rec, i) => {
        if (y > 270) { doc.addPage(); y = 20; }
        const bullet = `${i + 1}.`;
        doc.setFont("helvetica", "bold");
        doc.text(bullet, m, y);
        doc.setFont("helvetica", "normal");
        const lines = doc.splitTextToSize(rec, pw - m * 2 - 10);
        doc.text(lines, m + 8, y);
        y += lines.length * 5 + 4;
      });

      addOfficialFooter(doc);
      doc.save(`HealthIntelix-Executive-Summary-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("Executive summary PDF exported");
    } catch (e: any) {
      toast.error("PDF generation failed", { description: e.message });
    } finally {
      setGenerating(null);
    }
  };

  const exportSymptomReportsPDF = () => {
    setGenerating("symptom");
    try {
      const doc = new jsPDF({ orientation: "landscape" });
      const m = 15;

      addOfficialHeader(doc, "Symptom Reports Register", `Total: ${reports.length} reports`);

      const rows = reports.map((r) => [
        new Date(r.created_at).toLocaleDateString("en-GB"),
        r.symptoms?.join(", ") || "—",
        r.severity || "—",
        r.location || "Auto-detected",
        r.age_range || "—",
        r.status || "—",
      ]);

      autoTable(doc, {
        startY: 54,
        head: [["Date", "Symptoms", "Severity", "Location", "Age Range", "Status"]],
        body: rows,
        margin: { left: m, right: m },
        theme: "grid",
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: "bold", fontSize: 8 },
        styles: { fontSize: 7, cellPadding: 4 },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        columnStyles: { 1: { cellWidth: 90 } },
        didParseCell: (data: any) => {
          if (data.section === "body" && data.column.index === 2) {
            const val = data.cell.raw?.toString().toLowerCase();
            if (val === "severe") { data.cell.styles.textColor = [220, 38, 38]; data.cell.styles.fontStyle = "bold"; }
            else if (val === "moderate") { data.cell.styles.textColor = [234, 88, 12]; }
          }
        },
      });

      addOfficialFooter(doc);
      doc.save(`HealthIntelix-Symptom-Reports-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("Symptom reports PDF exported");
    } catch (e: any) {
      toast.error("PDF generation failed", { description: e.message });
    } finally {
      setGenerating(null);
    }
  };

  const exportIntelligenceReportsPDF = () => {
    setGenerating("intel");
    try {
      const doc = new jsPDF();
      const pw = doc.internal.pageSize.getWidth();
      const m = 20;

      addOfficialHeader(doc, "Verified Intelligence Reports", `${intelReports.length} reports`);

      let y = 56;
      doc.setTextColor(30, 41, 59);

      for (const report of intelReports.slice(0, 20)) {
        if (y > 235) { doc.addPage(); y = 20; }

        // Report title with colored severity indicator
        const severityColor: Record<string, [number, number, number]> = {
          critical: [220, 38, 38], high: [234, 88, 12], medium: [245, 158, 11], low: [22, 163, 74],
        };
        const sc = severityColor[report.severity_level] || [100, 100, 100];
        doc.setFillColor(sc[0], sc[1], sc[2]);
        doc.rect(m, y - 3, 3, 8, "F");

        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 41, 59);
        const titleLines = doc.splitTextToSize(report.title || "Untitled", pw - m * 2 - 10);
        doc.text(titleLines, m + 8, y + 3);
        y += titleLines.length * 5 + 4;

        // Metadata line
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139);
        const meta = [
          report.affected_location,
          report.disease_or_event,
          report.severity_level?.toUpperCase(),
          report.audience === "ministry" ? "Ministry Only" : "Public",
          new Date(report.created_at).toLocaleDateString("en-GB"),
        ].filter(Boolean).join("  |  ");
        doc.text(meta, m + 8, y);
        y += 7;

        // Summary
        doc.setTextColor(50, 50, 50);
        doc.setFontSize(9);
        const summary = report.audience === "ministry" ? report.ai_summary : (report.public_summary || report.ai_summary);
        if (summary) {
          const lines = doc.splitTextToSize(cleanMarkdown(summary).substring(0, 1000), pw - m * 2 - 8);
          doc.text(lines, m + 8, y);
          y += lines.length * 4.5 + 4;
        }

        // Recommended action
        if (report.recommended_interpretation) {
          doc.setFontSize(8);
          doc.setFont("helvetica", "bolditalic");
          doc.setTextColor(99, 102, 241);
          doc.text("Recommended Action:", m + 8, y);
          y += 4;
          doc.setFont("helvetica", "italic");
          doc.setTextColor(70, 70, 90);
          const rLines = doc.splitTextToSize(cleanMarkdown(report.recommended_interpretation).substring(0, 500), pw - m * 2 - 8);
          doc.text(rLines, m + 8, y);
          y += rLines.length * 4 + 4;
        }

        // Divider
        doc.setDrawColor(220, 225, 230);
        doc.setLineWidth(0.3);
        doc.line(m, y, pw - m, y);
        y += 10;
      }

      addOfficialFooter(doc);
      doc.save(`HealthIntelix-Intelligence-Reports-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("Intelligence reports PDF exported");
    } catch (e: any) {
      toast.error("PDF generation failed", { description: e.message });
    } finally {
      setGenerating(null);
    }
  };

  const exportDraftPDF = (report: any) => {
    const doc = new jsPDF();
    const pw = doc.internal.pageSize.getWidth();
    const m = 20;

    addOfficialHeader(doc, "DRAFT — Intelligence Report", report.audience === "ministry" ? "Ministry Classification" : "Public Release");

    // DRAFT watermark
    doc.setTextColor(240, 200, 200);
    doc.setFontSize(60);
    doc.setFont("helvetica", "bold");
    doc.text("DRAFT", pw / 2, 160, { align: "center", angle: 35 });

    let y = 58;
    doc.setTextColor(30, 41, 59);

    // Title
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    const titleLines = doc.splitTextToSize(report.title || "Untitled", pw - m * 2);
    doc.text(titleLines, m, y);
    y += titleLines.length * 7 + 6;

    // Metadata table
    const metaRows: string[][] = [];
    if (report.affected_location) metaRows.push(["Location", report.affected_location]);
    if (report.disease_or_event) metaRows.push(["Disease / Event", report.disease_or_event]);
    metaRows.push(["Severity", (report.severity_level || "—").toUpperCase()]);
    if (report.confidence_rating) metaRows.push(["Confidence Rating", report.confidence_rating]);
    metaRows.push(["Audience", report.audience === "ministry" ? "Ministry of Health" : "General Public"]);
    metaRows.push(["Generated", new Date(report.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })]);
    metaRows.push(["Status", report.status === "draft" ? "Draft — Awaiting Review" : "Pending Verification"]);

    autoTable(doc, {
      startY: y,
      body: metaRows,
      margin: { left: m, right: m },
      theme: "plain",
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 45, textColor: [100, 116, 139] },
        1: { textColor: [30, 41, 59] },
      },
    });
    y = (doc as any).lastAutoTable.finalY + 10;

    // Summary
    const summary = report.audience === "ministry" ? report.ai_summary : (report.public_summary || report.ai_summary);
    if (summary) {
      if (y > 230) { doc.addPage(); y = 20; }
      y = addSectionTitle(doc, "Summary", y);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(50, 50, 50);
      const lines = doc.splitTextToSize(cleanMarkdown(summary), pw - m * 2);
      doc.text(lines, m, y);
      y += lines.length * 5 + 8;
    }

    // Recommended action
    if (report.recommended_interpretation) {
      if (y > 230) { doc.addPage(); y = 20; }
      y = addSectionTitle(doc, "Recommended Action", y, [147, 51, 234]);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(50, 50, 50);
      const rLines = doc.splitTextToSize(cleanMarkdown(report.recommended_interpretation), pw - m * 2);
      doc.text(rLines, m, y);
    }

    addOfficialFooter(doc, true);
    doc.save(`HealthIntelix-Draft-${report.title?.replace(/\s+/g, "-").slice(0, 30)}.pdf`);
    toast.success("Draft PDF downloaded");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Export Reports (PDF)</h2>

      <Card className="bg-gradient-card border-border shadow-card border-l-4 border-l-primary">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h4 className="font-semibold">Executive Summary for Ministry</h4>
          </div>
          <p className="text-sm text-muted-foreground">
            Generate a comprehensive PDF report including outbreak status, severity breakdown,
            verified intelligence, and recommended actions.
          </p>
          <Button onClick={exportExecutiveSummaryPDF} disabled={!!generating} className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
            {generating === "executive" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
            Export Executive Summary PDF
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-warning" />
              <h4 className="font-semibold text-sm">Symptom Reports</h4>
            </div>
            <p className="text-xs text-muted-foreground">Export all symptom reports as a formatted PDF table.</p>
            <Button variant="outline" onClick={exportSymptomReportsPDF} disabled={!!generating} className="w-full">
              {generating === "symptom" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
              Download PDF
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border shadow-card">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-success" />
              <h4 className="font-semibold text-sm">Intelligence Reports</h4>
            </div>
            <p className="text-xs text-muted-foreground">Export verified intelligence reports with summaries.</p>
            <Button variant="outline" onClick={exportIntelligenceReportsPDF} disabled={!!generating} className="w-full">
              {generating === "intel" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
              Download PDF
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Draft Reports from Pipeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="h-5 w-5 text-warning" />
            Draft Reports from Pipeline
          </h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
            {draftReports.length} pending
          </span>
        </div>

        {draftReports.length === 0 ? (
          <Card className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-6 text-center text-muted-foreground text-sm">
              No draft reports yet. Run the intelligence pipeline to generate drafts.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {draftReports.map((report) => (
              <Card key={report.id} className="bg-gradient-card border-border shadow-card border-l-4 border-l-warning">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          report.severity_level === "critical" ? "bg-destructive/20 text-destructive" :
                          report.severity_level === "high" ? "bg-warning/20 text-warning" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {report.severity_level}
                        </span>
                        <span className="text-[10px] uppercase font-medium px-2 py-0.5 rounded bg-primary/10 text-primary">
                          {report.status === "draft" ? "Draft" : "Pending Verification"}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {report.audience === "ministry" ? "🏛 Ministry" : "👥 Public"}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm truncate">{report.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {report.affected_location && `📍 ${report.affected_location}`}
                        {report.disease_or_event && ` · ${report.disease_or_event}`}
                        {` · ${new Date(report.created_at).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>

                  {(report.ai_summary || report.public_summary) && (
                    <p className="text-xs text-muted-foreground line-clamp-3 bg-muted/50 rounded p-2">
                      {report.audience === "ministry" ? report.ai_summary : (report.public_summary || report.ai_summary)}
                    </p>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => exportDraftPDF(report)}>
                      <Download className="h-3 w-3 mr-1" /> Download Draft PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="default"
                      className="text-xs bg-success hover:bg-success/90 text-success-foreground"
                      onClick={async () => {
                        const { error } = await supabase.from("intelligence_reports").update({ status: "verified", verified_at: new Date().toISOString() }).eq("id", report.id);
                        if (error) { toast.error("Failed to verify"); return; }
                        toast.success("Report verified & published");
                        fetchData();
                      }}
                    >
                      <CheckCircle className="h-3 w-3 mr-1" /> Verify & Publish
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminExport;
