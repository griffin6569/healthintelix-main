import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Calendar,
  CheckCircle,
  ClipboardList,
  FileText,
  Filter,
  Loader2,
  MapPin,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

type SymptomReport = Database["public"]["Tables"]["symptom_reports"]["Row"];

type ReportBuilderState = {
  disease: string;
  location: string;
  ageRange: string;
  dateFrom: string;
  dateTo: string;
  audience: "both" | "public" | "ministry";
};

type GeneratedDraft = {
  title: string;
  severity_level: "low" | "medium" | "high" | "critical";
  confidence_rating: string;
  affected_location: string | null;
  disease_or_event: string;
  ai_summary: string;
  public_summary: string;
  recommended_interpretation: string;
  timeline: string;
  audience: "both" | "public" | "ministry";
  source_count: number;
};

const ageRangeOptions = ["all", "Under 5", "5-17", "18-35", "36-59", "60+"];

const severityBadgeClasses: Record<string, string> = {
  severe: "bg-destructive/20 text-destructive border-destructive/30",
  moderate: "bg-warning/20 text-warning border-warning/30",
  mild: "bg-success/20 text-success border-success/30",
};

const statusClasses: Record<string, string> = {
  pending: "bg-warning/15 text-warning border-warning/30",
  reviewed: "bg-success/15 text-success border-success/30",
  dismissed: "bg-muted text-muted-foreground border-border",
};

const diseaseAdviceMap: Array<{ match: RegExp; official: string[]; public: string[] }> = [
  {
    match: /cholera|acute watery diarrhea|diarrh/i,
    official: [
      "Prioritize dehydration screening, oral rehydration point activation, and rapid stool-sample testing where available.",
      "Check water source safety, sanitation breakdowns, and any shared food or funeral exposure links in the affected area.",
      "Prepare facility escalation for severe dehydration, especially in children and older adults.",
    ],
    public: [
      "Use safe drinking water, oral rehydration solution, and frequent handwashing with soap.",
      "Seek urgent care immediately for weakness, confusion, sunken eyes, or inability to drink.",
      "Avoid sharing untreated water, food from unsafe sources, and unwashed utensils.",
    ],
  },
  {
    match: /malaria/i,
    official: [
      "Recommend rapid malaria testing, fever triage, and same-day treatment confirmation for positive cases.",
      "Review mosquito exposure hotspots, bed-net coverage, and recent rainfall patterns around reported locations.",
      "Escalate severe fever, convulsions, altered consciousness, or persistent vomiting for urgent clinical review.",
    ],
    public: [
      "Sleep under treated bed nets, drain standing water, and seek testing quickly for fever or chills.",
      "Go to a clinic urgently for trouble breathing, confusion, convulsions, or repeated vomiting.",
      "Do not self-medicate repeatedly without testing if fever continues.",
    ],
  },
  {
    match: /measles|rash/i,
    official: [
      "Screen for fever-rash clusters, vaccination gaps, and school or household exposure chains.",
      "Strengthen isolation guidance and check immunization status in the affected community.",
      "Escalate eye involvement, breathing difficulty, or dehydration for immediate clinical review.",
    ],
    public: [
      "Keep anyone with fever and rash away from crowded spaces until reviewed by a clinician.",
      "Check vaccination status of children and seek care quickly if rash spreads or breathing becomes difficult.",
      "Avoid close sharing of utensils, bedding, and classrooms where possible during active symptoms.",
    ],
  },
  {
    match: /covid|influenza|flu|respiratory|pneumonia|cough/i,
    official: [
      "Review respiratory triage, cluster linkage, and masking or ventilation needs in shared indoor settings.",
      "Watch for oxygen-demand signals such as breathing difficulty, fast breathing, and elderly or chronic-disease exposure.",
      "Coordinate testing and isolation guidance in schools, facilities, or workplaces if clustering continues.",
    ],
    public: [
      "Improve ventilation, limit close contact when coughing, and wear a mask around vulnerable people.",
      "Seek urgent help for chest pain, blue lips, severe weakness, or difficulty breathing.",
      "Stay home when sick and wash hands often to reduce spread.",
    ],
  },
  {
    match: /dengue/i,
    official: [
      "Assess mosquito breeding conditions, fever clusters, and warning signs such as abdominal pain or bleeding.",
      "Promote fluid management and close observation for sudden deterioration after fever onset.",
      "Escalate platelet-risk warning signs and suspected severe dengue immediately.",
    ],
    public: [
      "Remove standing water, wear long sleeves, and use mosquito repellents where available.",
      "Drink plenty of fluids and seek urgent care for bleeding, severe abdominal pain, or persistent vomiting.",
      "Do not ignore fever that returns after temporary improvement.",
    ],
  },
  {
    match: /typhoid/i,
    official: [
      "Review water, food handling, and sanitation exposures alongside prolonged fever and abdominal complaints.",
      "Encourage diagnostic confirmation and facility review where multiple linked reports exist.",
      "Monitor for dehydration, confusion, or worsening abdominal pain that may indicate severe illness.",
    ],
    public: [
      "Use safe water, eat well-cooked food, and wash hands thoroughly before meals.",
      "Seek care for ongoing fever, severe stomach pain, vomiting, or weakness.",
      "Avoid untreated water and food from unsafe vendors during active local concern.",
    ],
  },
];

const getShortDate = (value: string) =>
  new Date(value).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });

const getDateTime = (value: string) =>
  new Date(value).toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const toTitleCase = (value: string) =>
  value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");

const buildCountSummary = (values: string[]) => {
  const counts = values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => `${label} (${count})`);
};

const deriveSeverityLevel = (reports: SymptomReport[]): "low" | "medium" | "high" | "critical" => {
  const severe = reports.filter((report) => report.severity === "severe").length;
  const moderate = reports.filter((report) => report.severity === "moderate").length;

  if (severe >= 3 || (reports.length >= 4 && severe / reports.length >= 0.5)) return "critical";
  if (severe > 0) return "high";
  if (moderate > 0) return "medium";
  return "low";
};

const deriveConfidence = (reports: SymptomReport[]) => {
  const completenessScore = reports.filter((report) => report.location || report.age_range || report.notes).length;
  if (reports.length >= 6 && completenessScore / reports.length >= 0.7) return "High";
  if (reports.length >= 3) return "Medium";
  return "Low";
};

const pickAdvice = (disease: string) => {
  const match = diseaseAdviceMap.find((entry) => entry.match.test(disease));
  if (match) return match;

  return {
    official: [
      "Validate the syndrome with facility review, rapid triage, and focused follow-up in the affected location.",
      "Look for clustering by household, school, workplace, water point, or market exposure.",
      "Escalate any report showing severe dehydration, confusion, persistent vomiting, or breathing difficulty.",
    ],
    public: [
      "Monitor symptoms closely, avoid exposing others when unwell, and seek care early if symptoms worsen.",
      "Keep hands clean, use safe food and water, and follow local health guidance in the affected area.",
      "Go to a clinic urgently for danger signs such as trouble breathing, severe weakness, confusion, or persistent vomiting.",
    ],
  };
};

const buildGeneratedDraft = (reports: SymptomReport[], builder: ReportBuilderState): GeneratedDraft => {
  const sortedReports = [...reports].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const firstDate = sortedReports[0]?.created_at || new Date().toISOString();
  const lastDate = sortedReports[sortedReports.length - 1]?.created_at || new Date().toISOString();
  const severityLevel = deriveSeverityLevel(sortedReports);
  const confidence = deriveConfidence(sortedReports);
  const disease = toTitleCase(builder.disease.trim());
  const explicitLocation = builder.location.trim();
  const locationValues = sortedReports.map((report) => report.location).filter(Boolean) as string[];
  const topLocations = buildCountSummary(locationValues).slice(0, 3);
  const topSymptoms = buildCountSummary(sortedReports.flatMap((report) => report.symptoms.filter(Boolean))).slice(0, 6);
  const ageValues = buildCountSummary(sortedReports.map((report) => report.age_range).filter(Boolean) as string[]);
  const severeCount = sortedReports.filter((report) => report.severity === "severe").length;
  const moderateCount = sortedReports.filter((report) => report.severity === "moderate").length;
  const mildCount = sortedReports.filter((report) => report.severity === "mild").length;
  const affectedLocation = explicitLocation || topLocations.map((item) => item.split(" (")[0]).join(", ") || null;
  const ageScope = builder.ageRange !== "all" ? builder.ageRange : ageValues[0]?.split(" (")[0] || "mixed age groups";
  const advice = pickAdvice(disease);
  const timeline = `Reporting window: ${getShortDate(firstDate)} to ${getShortDate(lastDate)}. ${sortedReports.length} anonymous symptom reports were reviewed for ${affectedLocation || "the selected area"}.`;

  const reportLines = sortedReports.map((report, index) => {
    const symptomSummary = report.symptoms.length > 0 ? report.symptoms.join(", ") : "Narrative description only";
    const noteSummary = report.notes ? report.notes.trim() : "No additional volunteer narrative provided.";
    return `- Case ${index + 1}: ${getShortDate(report.created_at)} | Location: ${report.location || "Not stated"} | Age: ${report.age_range || "Not stated"} | Severity: ${report.severity} | Symptoms: ${symptomSummary} | Narrative: ${noteSummary}`;
  });

  const medicalInterpretation =
    severityLevel === "critical"
      ? `The current symptom pattern suggests a high-priority event requiring urgent coordination, because severe reports are frequent and the affected presentation is consistent enough to justify immediate escalation for ${disease}.`
      : severityLevel === "high"
        ? `The symptom cluster suggests a clinically significant ${disease} concern that should receive prompt surveillance follow-up and active case finding, especially where severe symptoms were reported.`
        : severityLevel === "medium"
          ? `The reports are compatible with an emerging ${disease} pattern that merits structured follow-up, continued surveillance, and community messaging before the burden worsens.`
          : `The available reports currently suggest a lower-intensity ${disease} signal, but continued observation is still required because early clusters can expand quickly.`;

  const conclusion =
    severityLevel === "critical"
      ? `Conclusion: This cluster should be treated as a critical ministry or NGO-grade signal requiring immediate review, rapid response readiness, and formal follow-up in ${affectedLocation || "the reported area"}.`
      : severityLevel === "high"
        ? `Conclusion: This signal is strong enough to justify targeted clinical verification, active monitoring, and operational preparedness in ${affectedLocation || "the reported area"}.`
        : severityLevel === "medium"
          ? `Conclusion: This signal warrants continued structured monitoring and localized preventive action in ${affectedLocation || "the reported area"}.`
          : `Conclusion: This signal is currently limited, but it should remain under surveillance with precautionary communication and prompt reassessment if cases increase.`;

  const title = `${disease} symptom surveillance report - ${affectedLocation || "selected locations"}`;
  const aiSummary = [
    "Medical Situation Report",
    `Report Type: Ministry / NGO technical draft`,
    `Disease or Syndrome: ${disease}`,
    `Affected Location: ${affectedLocation || "Not fixed by admin"}`,
    `Age Scope: ${ageScope}`,
    `Reporting Window: ${getShortDate(firstDate)} to ${getShortDate(lastDate)}`,
    `Anonymous Source Count: ${sortedReports.length}`,
    "",
    "1. Executive Summary",
    `${sortedReports.length} anonymous volunteer symptom reports were reviewed for ${disease} in ${affectedLocation || "the selected area"}. Severity distribution was ${severeCount} severe, ${moderateCount} moderate, and ${mildCount} mild reports. Dominant symptoms included ${topSymptoms.length > 0 ? topSymptoms.join(", ") : "non-standard narrative complaints"}. Confidence in the pattern is rated ${confidence}.`,
    "",
    "2. Epidemiological Snapshot",
    `- Severity profile: ${severeCount} severe, ${moderateCount} moderate, ${mildCount} mild`,
    `- Dominant symptoms: ${topSymptoms.length > 0 ? topSymptoms.join("; ") : "No repeated preset symptoms recorded"}`,
    `- Locations mentioned: ${topLocations.length > 0 ? topLocations.join("; ") : "No volunteer location detail entered"}`,
    `- Age profile: ${ageValues.length > 0 ? ageValues.join("; ") : "No age-range pattern available"}`,
    "",
    "3. Volunteer Narrative Synthesis",
    ...reportLines,
    "",
    "4. Medical Interpretation",
    medicalInterpretation,
    "",
    "5. AI-Assisted Recommendations",
    ...advice.official.map((item) => `- ${item}`),
    "",
    "6. Conclusion",
    conclusion,
  ].join("\n");

  const publicSummary = [
    "Citizen Overview",
    `Health teams reviewed ${sortedReports.length} anonymous community symptom reports related to ${disease}${affectedLocation ? ` in ${affectedLocation}` : ""} between ${getShortDate(firstDate)} and ${getShortDate(lastDate)}.`,
    `The main symptoms being seen are ${topSymptoms.length > 0 ? topSymptoms.map((item) => item.split(" (")[0]).join(", ") : "general illness complaints described by volunteers"}.`,
    "",
    "Precautions the public should take",
    ...advice.public.map((item) => `- ${item}`),
    "",
    "Public conclusion",
    severityLevel === "critical"
      ? "This is a serious signal. Residents should follow local health instructions closely and seek care early for danger signs."
      : severityLevel === "high"
        ? "This report suggests a significant health concern. The public should act early, monitor symptoms, and avoid delaying care."
        : "This report is being monitored. People should stay alert, follow prevention guidance, and seek care if symptoms worsen.",
  ].join("\n");

  return {
    title,
    severity_level: severityLevel,
    confidence_rating: confidence,
    affected_location: affectedLocation,
    disease_or_event: disease,
    ai_summary: aiSummary,
    public_summary: publicSummary,
    recommended_interpretation: advice.public.join("\n"),
    timeline,
    audience: builder.audience,
    source_count: sortedReports.length,
  };
};

const AdminReports = () => {
  const [reports, setReports] = useState<SymptomReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [builder, setBuilder] = useState<ReportBuilderState>({
    disease: "",
    location: "",
    ageRange: "all",
    dateFrom: "",
    dateTo: "",
    audience: "both",
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [generatedDraft, setGeneratedDraft] = useState<GeneratedDraft | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      const { data } = await supabase.from("symptom_reports").select("*").order("created_at", { ascending: false });
      if (data) setReports(data);
      setLoading(false);
    };

    fetchReports();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const locationMatch = !builder.location || (report.location || "").toLowerCase().includes(builder.location.toLowerCase());
      const ageMatch = builder.ageRange === "all" || report.age_range === builder.ageRange;
      const reportDate = report.created_at.slice(0, 10);
      const fromMatch = !builder.dateFrom || reportDate >= builder.dateFrom;
      const toMatch = !builder.dateTo || reportDate <= builder.dateTo;
      return locationMatch && ageMatch && fromMatch && toMatch;
    });
  }, [reports, builder.location, builder.ageRange, builder.dateFrom, builder.dateTo]);

  const selectedFilteredReports = filteredReports.filter((report) => selectedIds.includes(report.id));
  const generationReports = selectedFilteredReports.length > 0 ? selectedFilteredReports : filteredReports;

  const toggleSelected = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));
  };

  const selectAllFiltered = () => setSelectedIds(filteredReports.map((report) => report.id));
  const clearSelection = () => setSelectedIds([]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("symptom_reports").update({ status }).eq("id", id);
    setReports((prev) => prev.map((report) => (report.id === id ? { ...report, status } : report)));
    toast.success(`Report marked as ${status}`);
  };

  const deleteReport = async (id: string) => {
    const { error } = await supabase.from("symptom_reports").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete report");
      return;
    }

    setReports((prev) => prev.filter((report) => report.id !== id));
    setSelectedIds((prev) => prev.filter((value) => value !== id));
    toast.success("Report deleted");
  };

  const generateDraft = () => {
    if (!builder.disease.trim()) {
      toast.error("Enter the disease or syndrome before generating a report.");
      return;
    }

    if (generationReports.length === 0) {
      toast.error("No symptom reports match the selected criteria.");
      return;
    }

    setGeneratedDraft(buildGeneratedDraft(generationReports, builder));
    toast.success("Draft report generated. Review and save it to the verification queue.");
  };

  const saveDraft = async () => {
    if (!generatedDraft) return;
    setSavingDraft(true);
    const { error } = await supabase.from("intelligence_reports").insert({
      title: generatedDraft.title,
      affected_location: generatedDraft.affected_location,
      disease_or_event: generatedDraft.disease_or_event,
      ai_summary: generatedDraft.ai_summary,
      public_summary: generatedDraft.public_summary,
      recommended_interpretation: generatedDraft.recommended_interpretation,
      timeline: generatedDraft.timeline,
      severity_level: generatedDraft.severity_level,
      confidence_rating: generatedDraft.confidence_rating,
      source_count: generatedDraft.source_count,
      audience: generatedDraft.audience,
      status: "draft",
      sources_used: null,
    });
    setSavingDraft(false);

    if (error) {
      toast.error("Failed to save draft report.");
      return;
    }

    toast.success("Draft saved to the intelligence verification queue.");
    setGeneratedDraft(null);
  };

  if (loading) return <div className="text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold">Symptom Reports ({reports.length})</h2>
        <p className="text-sm text-muted-foreground">
          Build ministry or NGO-grade drafts from anonymous volunteer symptom reports, then send them to the verification queue for approval before any public-facing version is visible.
        </p>
      </div>

      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Symptom Intelligence Builder
          </CardTitle>
          <CardDescription>
            Choose disease, location, age range, and date window. The system will create a technical ministry or NGO report and a simplified citizen version from the matching anonymous symptom submissions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Disease / Syndrome</label>
              <Input value={builder.disease} onChange={(event) => setBuilder((prev) => ({ ...prev, disease: event.target.value }))} placeholder="Example: Cholera, Malaria, Influenza-like illness" className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Location</label>
              <Input value={builder.location} onChange={(event) => setBuilder((prev) => ({ ...prev, location: event.target.value }))} placeholder="County, district, town, or facility" className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Age Range</label>
              <Select value={builder.ageRange} onValueChange={(value) => setBuilder((prev) => ({ ...prev, ageRange: value }))}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ageRangeOptions.map((option) => <SelectItem key={option} value={option}>{option === "all" ? "All age groups" : option}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Date From</label>
              <Input type="date" value={builder.dateFrom} onChange={(event) => setBuilder((prev) => ({ ...prev, dateFrom: event.target.value }))} className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Date To</label>
              <Input type="date" value={builder.dateTo} onChange={(event) => setBuilder((prev) => ({ ...prev, dateTo: event.target.value }))} className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Audience Draft</label>
              <Select value={builder.audience} onValueChange={(value: "both" | "public" | "ministry") => setBuilder((prev) => ({ ...prev, audience: value }))}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">Ministry/NGO + Citizen versions</SelectItem>
                  <SelectItem value="ministry">Ministry/NGO technical only</SelectItem>
                  <SelectItem value="public">Citizen public summary only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-secondary/30 p-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Filter className="h-4 w-4" /> {filteredReports.length} reports match the criteria</span>
            <span className="flex items-center gap-1"><ClipboardList className="h-4 w-4" /> {selectedFilteredReports.length} manually selected</span>
            <Button type="button" variant="outline" size="sm" onClick={selectAllFiltered}>Select all filtered</Button>
            <Button type="button" variant="outline" size="sm" onClick={clearSelection}>Clear selection</Button>
            <Button type="button" size="sm" onClick={generateDraft}><Sparkles className="h-4 w-4 mr-1" />Generate report draft</Button>
          </div>

          {generatedDraft && (
            <div className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">Generated Draft Preview</h3>
                  <p className="text-sm text-muted-foreground">This draft will be saved to the verification queue and can be approved later for public visibility.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-primary/30 text-primary">{generatedDraft.severity_level}</Badge>
                  <Badge variant="outline">{generatedDraft.confidence_rating} confidence</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Report Title</label>
                <Input value={generatedDraft.title} onChange={(event) => setGeneratedDraft((prev) => prev ? { ...prev, title: event.target.value } : prev)} className="bg-background" />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Ministry / NGO Technical Report</label>
                  <Textarea value={generatedDraft.ai_summary} onChange={(event) => setGeneratedDraft((prev) => prev ? { ...prev, ai_summary: event.target.value } : prev)} className="min-h-[280px] bg-background text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Citizen Public Report</label>
                  <Textarea value={generatedDraft.public_summary} onChange={(event) => setGeneratedDraft((prev) => prev ? { ...prev, public_summary: event.target.value } : prev)} className="min-h-[280px] bg-background text-sm" />
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Smart AI Recommendations</label>
                  <Textarea value={generatedDraft.recommended_interpretation} onChange={(event) => setGeneratedDraft((prev) => prev ? { ...prev, recommended_interpretation: event.target.value } : prev)} className="min-h-[140px] bg-background text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Timeline / Date Summary</label>
                  <Textarea value={generatedDraft.timeline} onChange={(event) => setGeneratedDraft((prev) => prev ? { ...prev, timeline: event.target.value } : prev)} className="min-h-[140px] bg-background text-sm" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={saveDraft} disabled={savingDraft}>
                  {savingDraft ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileText className="h-4 w-4 mr-2" />}
                  Save to verification queue
                </Button>
                <Button variant="outline" onClick={() => setGeneratedDraft(null)}>Discard draft</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredReports.map((report) => {
          const isSelected = selectedIds.includes(report.id);
          return (
            <Card key={report.id} className="bg-gradient-card border-border shadow-card overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={severityBadgeClasses[report.severity] || severityBadgeClasses.mild}>{report.severity.toUpperCase()}</Badge>
                      <Badge variant="outline" className={statusClasses[report.status] || statusClasses.pending}>{report.status}</Badge>
                      {report.symptoms.length === 0 && <Badge variant="outline">Narrative only</Badge>}
                    </div>
                    <CardTitle className="text-lg">Anonymous volunteer report {report.id.slice(0, 8).toUpperCase()}</CardTitle>
                    <CardDescription>This source remains anonymous in the generated report. Location, age, date, symptoms, and volunteer narrative can still be used in ministry and citizen summaries.</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant={isSelected ? "default" : "outline"} size="sm" onClick={() => toggleSelected(report.id)}>{isSelected ? "Included" : "Include"}</Button>
                    {report.status === "pending" && (
                      <>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => updateStatus(report.id, "reviewed")}><CheckCircle className="h-4 w-4 text-success" /></Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => updateStatus(report.id, "dismissed")}><XCircle className="h-4 w-4 text-destructive" /></Button>
                      </>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-8 w-8"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Report</AlertDialogTitle>
                          <AlertDialogDescription>This action cannot be undone. Are you sure?</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteReport(report.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-lg border border-border bg-secondary/30 p-3">
                    <div className="mb-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"><Calendar className="h-3.5 w-3.5" />Submitted</div>
                    <p className="text-sm font-medium">{getDateTime(report.created_at)}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-3">
                    <div className="mb-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"><MapPin className="h-3.5 w-3.5" />Location</div>
                    <p className="text-sm font-medium">{report.location || "Not provided"}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-3">
                    <div className="mb-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"><UserRound className="h-3.5 w-3.5" />Age Range</div>
                    <p className="text-sm font-medium">{report.age_range || "Not provided"}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-3">
                    <div className="mb-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"><ShieldAlert className="h-3.5 w-3.5" />Internal Status</div>
                    <p className="text-sm font-medium">{report.status}</p>
                  </div>
                </div>
                <Separator />
                <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                  <div className="rounded-lg border border-border bg-secondary/20 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><ClipboardList className="h-4 w-4 text-primary" />Symptoms entered</div>
                    <div className="flex flex-wrap gap-2">
                      {report.symptoms.length > 0 ? report.symptoms.map((symptom) => <Badge key={symptom} variant="outline" className="text-[11px]">{symptom}</Badge>) : <Badge variant="outline" className="text-[11px]">Narrative-only submission</Badge>}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/20 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><MessageSquareText className="h-4 w-4 text-primary" />Volunteer narrative</div>
                    <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{report.notes || "No additional notes were entered."}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filteredReports.length === 0 && <p className="text-center text-muted-foreground py-8">No reports match the selected criteria.</p>}
      </div>
    </div>
  );
};

export default AdminReports;
