import { useState } from "react";
import { Send, Check, MapPin, User, AlertCircle, Loader2, Plus, PencilLine, MessageSquareText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const symptoms = [
  "Fever", "Cough", "Headache", "Diarrhea", "Vomiting",
  "Fatigue", "Rash", "Breathing difficulty", "Sore throat",
  "Body pain", "Chills", "Loss of taste/smell",
];

const severityLevels = [
  { label: "Mild", value: "mild", color: "bg-success/20 text-success border-success/30" },
  { label: "Moderate", value: "moderate", color: "bg-warning/20 text-warning border-warning/30" },
  { label: "Severe", value: "severe", color: "bg-destructive/20 text-destructive border-destructive/30" },
];

const ageRanges = [
  "Under 5",
  "5-17",
  "18-35",
  "36-59",
  "60+",
];

const writingHelpers = [
  {
    label: "When it started",
    text: "Symptoms started on/about: ",
  },
  {
    label: "Who is affected",
    text: "Number of people affected: ",
  },
  {
    label: "What changed",
    text: "What changed or became worse: ",
  },
];

const SymptomReportSection = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState("");
  const [severity, setSeverity] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const toggle = (symptom: string) => {
    setSelected((prev) =>
      prev.includes(symptom) ? prev.filter((item) => item !== symptom) : [...prev, symptom]
    );
  };

  const addCustomSymptom = () => {
    const trimmed = customSymptom.trim();
    if (!trimmed) return;

    const normalized = trimmed.toLowerCase();
    const alreadyIncluded = selected.some((item) => item.toLowerCase() === normalized);

    if (alreadyIncluded) {
      toast.info("That symptom is already in your report.");
      setCustomSymptom("");
      return;
    }

    setSelected((prev) => [...prev, trimmed]);
    setCustomSymptom("");
  };

  const addWritingHelper = (text: string) => {
    setNotes((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return text;
      if (trimmed.includes(text)) return prev;
      return `${prev.trimEnd()}\n${text}`;
    });
  };

  const handleSubmit = async () => {
    const trimmedNotes = notes.trim();
    const trimmedLocation = location.trim();

    if (selected.length === 0 && trimmedNotes.length < 20) {
      toast.error("Add a symptom or write a short description so the report has enough detail.");
      return;
    }

    if (!severity) {
      toast.error("Please select severity level");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("symptom_reports").insert({
      user_id: user?.id,
      symptoms: selected,
      severity,
      age_range: ageRange || null,
      location: trimmedLocation || null,
      notes: trimmedNotes || null,
    });

    if (error) {
      toast.error("Failed to submit report. Please try again.");
      setLoading(false);
      return;
    }

    setSubmitted(true);
    setLoading(false);
    toast.success("Report submitted successfully. Thank you for contributing to community health.");

    setTimeout(() => {
      setSubmitted(false);
      setSelected([]);
      setCustomSymptom("");
      setSeverity("");
      setAgeRange("");
      setLocation("");
      setNotes("");
    }, 3000);
  };

  return (
    <section id="report" className="py-20">
      <div className="container">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">
              Report <span className="text-gradient-primary">Symptoms</span>
            </h2>
            <p className="text-muted-foreground">
              Share what you are experiencing in your own words. You can still tap common symptoms, but you are not limited to the preset list.
            </p>
          </div>

          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="space-y-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-primary" />
                Tell us what is happening
              </CardTitle>
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-muted-foreground">
                Write in English or Swahili. Include anything that would help a health worker understand the situation, such as how long it has been happening, how many people are affected, and what feels unusual.
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-sm text-muted-foreground">Choose common symptoms</Label>
                <div className="flex flex-wrap gap-2">
                  {symptoms.map((symptom) => (
                    <button
                      key={symptom}
                      type="button"
                      aria-pressed={selected.includes(symptom)}
                      onClick={() => toggle(symptom)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                        selected.includes(symptom)
                          ? "bg-primary/20 border-primary/50 text-primary"
                          : "bg-secondary border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                      }`}
                    >
                      {selected.includes(symptom) && <Check className="inline h-3 w-3 mr-1" />}
                      {symptom}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="custom-symptom" className="text-sm text-muted-foreground">
                  Add symptoms not listed above
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="custom-symptom"
                    value={customSymptom}
                    onChange={(event) => setCustomSymptom(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addCustomSymptom();
                      }
                    }}
                    placeholder="Example: dizziness, stomach cramps, night sweats"
                    className="bg-secondary border-border"
                  />
                  <Button type="button" variant="outline" onClick={addCustomSymptom} className="shrink-0">
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>

              {selected.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Included in this report</Label>
                  <div className="flex flex-wrap gap-2">
                    {selected.map((symptom) => (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => toggle(symptom)}
                        className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                        aria-label={`Remove ${symptom} from report`}
                      >
                        {symptom} x
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Severity</Label>
                <div className="grid gap-2 md:grid-cols-3">
                  {severityLevels.map((level) => (
                    <button
                      key={level.value}
                      type="button"
                      aria-pressed={severity === level.value}
                      onClick={() => setSeverity(level.value)}
                      className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                        severity === level.value ? level.color : "bg-secondary border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-sm text-muted-foreground">Location</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="County, town, facility, or neighbourhood"
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Age range</Label>
                  <div className="flex flex-wrap gap-2">
                    {ageRanges.map((range) => (
                      <button
                        key={range}
                        type="button"
                        aria-pressed={ageRange === range}
                        onClick={() => setAgeRange((prev) => prev === range ? "" : range)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                          ageRange === range
                            ? "bg-primary/20 border-primary/50 text-primary"
                            : "bg-secondary border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <Label htmlFor="report-notes" className="text-sm text-muted-foreground">
                    Describe the situation
                  </Label>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <PencilLine className="h-3.5 w-3.5" />
                    Guided writing support
                  </div>
                </div>
                <Textarea
                  id="report-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Example: My child started vomiting last night after dinner. Today there is fever and diarrhea, and two other people in the house have similar symptoms."
                  className="min-h-[150px] bg-secondary border-border"
                />
                <div className="flex flex-wrap gap-2">
                  {writingHelpers.map((helper) => (
                    <Button
                      key={helper.label}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addWritingHelper(helper.text)}
                      className="text-xs"
                    >
                      <MessageSquareText className="h-3.5 w-3.5 mr-1.5" />
                      {helper.label}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Helpful details: when it started, who is affected, where it is happening, anything recently eaten or visited, and whether the symptoms are getting worse.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground p-3 rounded-lg bg-secondary/50 flex-wrap">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {location.trim() || "Location can be typed manually"}</span>
                <span className="flex items-center gap-1"><User className="h-3 w-3" /> {user?.email ?? "Signed-in user"}</span>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={submitted || loading}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 glow-primary h-11"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : submitted ? (
                  <><Check className="h-4 w-4 mr-2" /> Submitted</>
                ) : (
                  <><Send className="h-4 w-4 mr-2" /> Submit Report</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default SymptomReportSection;
