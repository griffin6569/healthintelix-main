import { AlertTriangle, Bell, ChevronRight, Clock, MapPin, ShieldAlert, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const alerts = [
  {
    id: 1,
    title: "Cholera risk signal detected in Kisumu",
    description: "Multiple data sources confirm rising gastrointestinal symptoms correlating with heavy rainfall and unsafe water reports.",
    severity: "critical",
    region: "Kisumu County",
    time: "12 min ago",
    confidence: 92,
    sources: ["Community Reports", "News Intelligence", "Weather Data"],
  },
  {
    id: 2,
    title: "Respiratory illness cluster — Nairobi",
    description: "Unusual spike in respiratory symptoms detected across 3 sub-counties. Pattern suggests possible influenza surge.",
    severity: "high",
    region: "Nairobi County",
    time: "1 hour ago",
    confidence: 78,
    sources: ["Community Reports", "Clinic Data"],
  },
  {
    id: 3,
    title: "Malaria risk increasing — Coastal region",
    description: "Post-rainfall mosquito breeding conditions detected. Historical pattern suggests malaria cases will rise within 7–10 days.",
    severity: "medium",
    region: "Mombasa County",
    time: "3 hours ago",
    confidence: 85,
    sources: ["Weather Data", "Historical Pattern"],
  },
  {
    id: 4,
    title: "School absenteeism spike — Nakuru",
    description: "Multiple schools reporting 20%+ absenteeism. Cross-referencing with symptom reports for early outbreak detection.",
    severity: "medium",
    region: "Nakuru County",
    time: "5 hours ago",
    confidence: 65,
    sources: ["Absenteeism Data", "Community Reports"],
  },
];

const severityStyles: Record<string, { badge: string; border: string; icon: string }> = {
  critical: {
    badge: "bg-destructive text-destructive-foreground",
    border: "border-l-destructive",
    icon: "text-destructive",
  },
  high: {
    badge: "bg-warning text-warning-foreground",
    border: "border-l-warning",
    icon: "text-warning",
  },
  medium: {
    badge: "bg-primary/20 text-primary",
    border: "border-l-primary",
    icon: "text-primary",
  },
};

const AlertsSection = () => {
  return (
    <section id="alerts" className="py-20">
      <div className="container space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">
              Early Warning <span className="text-gradient-primary">Alerts</span>
            </h2>
            <p className="text-muted-foreground">AI-generated alerts from multi-source intelligence analysis.</p>
          </div>
          <Badge variant="outline" className="border-destructive/50 text-destructive hidden sm:flex items-center gap-1">
            <Bell className="h-3 w-3" />
            {alerts.filter((a) => a.severity === "critical").length} Critical
          </Badge>
        </div>

        <div className="space-y-4">
          {alerts.map((alert) => {
            const styles = severityStyles[alert.severity];
            return (
              <Card
                key={alert.id}
                className={`bg-gradient-card border-border shadow-card border-l-4 ${styles.border} hover:bg-secondary/30 transition-colors cursor-pointer`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <ShieldAlert className={`h-4 w-4 ${styles.icon}`} />
                        <h3 className="font-semibold text-sm">{alert.title}</h3>
                        <Badge className={`text-[10px] ${styles.badge}`}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {alert.description}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{alert.region}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{alert.time}</span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          <span className="font-mono">{alert.confidence}%</span> confidence
                        </span>
                      </div>

                      <div className="flex gap-1.5 flex-wrap">
                        {alert.sources.map((src) => (
                          <Badge key={src} variant="outline" className="text-[10px] border-border text-muted-foreground font-normal">
                            {src}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AlertsSection;
