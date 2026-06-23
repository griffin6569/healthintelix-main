import { ArrowRight, Radar, Globe, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-16">
      {/* Background effects */}
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px]" style={{ background: "var(--gradient-glow)" }} />

      <div className="container relative z-10 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Status badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Real-time health surveillance active
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
            Public Health{" "}
            <span className="text-gradient-primary">Intelligence</span>
            <br />
            That Saves Lives
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Collect health signals from communities, media, and environment.
            Detect outbreaks early. Warn institutions. Protect populations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary px-8 h-12 text-base" asChild>
              <a href="#report">
                Report Symptoms
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button variant="outline" size="lg" className="border-border hover:bg-secondary h-12 px-8 text-base" asChild>
              <a href="#dashboard">View Dashboard</a>
            </Button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-8 pt-12 max-w-lg mx-auto">
            {[
              { icon: Radar, value: "24/7", label: "Monitoring" },
              { icon: Globe, value: "47", label: "Counties" },
              { icon: Zap, value: "<5min", label: "Alert Time" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="text-center space-y-1">
                <Icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold font-mono">{value}</div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
