import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Smartphone, X } from "lucide-react";
import { AppLogoMark } from "@/components/AppLogo";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISSED_KEY = "healthintelix-pwa-prompt-dismissed";

const PWAInstallPrompt = () => {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const standalone = media.matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    setDismissed(window.localStorage.getItem(DISMISSED_KEY) === "true");

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
      setDismissed(false);
      window.localStorage.removeItem(DISMISSED_KEY);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallEvent(null);
    };

    const handleMediaChange = (evt: MediaQueryListEvent) => {
      if (evt.matches) setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    media.addEventListener("change", handleMediaChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
      media.removeEventListener("change", handleMediaChange);
    };
  }, []);

  const showPrompt = useMemo(() => {
    if (isInstalled || dismissed) return false;
    return Boolean(installEvent) || isIos;
  }, [dismissed, installEvent, isInstalled, isIos]);

  const handleInstall = async () => {
    if (!installEvent) return;
    setInstalling(true);
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    setInstalling(false);
    if (choice.outcome === "accepted") {
      setInstallEvent(null);
      setIsInstalled(true);
      return;
    }
    setDismissed(true);
    window.localStorage.setItem(DISMISSED_KEY, "true");
  };

  const handleDismiss = () => {
    setDismissed(true);
    window.localStorage.setItem(DISMISSED_KEY, "true");
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[80] max-w-sm">
      <Card className="border-primary/30 bg-card/95 shadow-card backdrop-blur">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AppLogoMark size="sm" />
            <div className="flex-1 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">Install HealthIntelix</h3>
                  <button
                    type="button"
                    onClick={handleDismiss}
                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    aria-label="Dismiss install prompt"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {installEvent ? (
                  <p className="text-xs text-muted-foreground">
                    This app can be installed on your device for faster access. Click the install button to add it to your home screen.
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    On iPhone or iPad, open the browser share menu and tap <span className="font-medium text-foreground">Add to Home Screen</span>.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {installEvent ? (
                  <Button onClick={handleInstall} disabled={installing} className="h-9">
                    <Download className="h-4 w-4 mr-2" />
                    {installing ? "Installing..." : "Install App"}
                  </Button>
                ) : (
                  <Button variant="outline" disabled className="h-9">
                    <Smartphone className="h-4 w-4 mr-2" />
                    Use Share Menu
                  </Button>
                )}
                <Button variant="ghost" onClick={handleDismiss} className="h-9">
                  Not now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PWAInstallPrompt;
