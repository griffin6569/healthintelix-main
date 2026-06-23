import { useEffect, useMemo, useState } from "react";
import AppLogo from "@/components/AppLogo";

const loadingSteps = [
  "Checking secure access",
  "Syncing surveillance signals",
  "Preparing dashboards and alerts",
];

const AppSplashScreen = () => {
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((value) => (value >= 92 ? value : value + 6));
    }, 280);

    return () => window.clearInterval(interval);
  }, []);

  const activeStep = useMemo(() => {
    if (progress < 38) return loadingSteps[0];
    if (progress < 72) return loadingSteps[1];
    return loadingSteps[2];
  }, [progress]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-background flex items-center justify-center px-6">
      <div className="absolute inset-0 grid-bg opacity-35" />
      <div className="absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(circle_at_top,hsl(187_80%_48%_/_0.22),transparent_58%)]" />
      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -right-20 bottom-12 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-xl">
        <div className="rounded-[2rem] border border-primary/20 bg-card/85 p-8 shadow-card backdrop-blur-xl">
          <div className="space-y-8">
            <div className="flex flex-col items-center text-center space-y-5">
              <AppLogo size="lg" className="flex-col gap-4" textClassName="text-4xl" />
              <div className="space-y-2">
                <p className="text-sm font-medium uppercase tracking-[0.28em] text-primary/90">
                  Community Health Intelligence
                </p>
                <p className="text-sm text-muted-foreground max-w-md">
                  Loading real-time health signals, verified intelligence, and response tools for the next decision.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.24em] text-muted-foreground">
                <span>{activeStep}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,hsl(187_100%_72%),hsl(187_80%_48%),hsl(200_90%_40%))] transition-[width] duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="grid gap-2">
                {loadingSteps.map((step, index) => {
                  const stepReached = progress >= (index + 1) * 30;
                  return (
                    <div key={step} className="flex items-center gap-3 text-sm">
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-colors ${
                          stepReached ? "bg-primary shadow-[0_0_12px_hsl(187_80%_48%_/_0.7)]" : "bg-muted-foreground/30"
                        }`}
                      />
                      <span className={stepReached ? "text-foreground" : "text-muted-foreground"}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppSplashScreen;
