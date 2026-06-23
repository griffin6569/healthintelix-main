import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const AdminAlerts = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("alerts").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { if (data) setAlerts(data); setLoading(false); });
  }, []);

  const toggleAlert = async (id: string, isActive: boolean) => {
    await supabase.from("alerts").update({ is_active: !isActive }).eq("id", id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, is_active: !isActive } : a)));
    toast.success(`Alert ${!isActive ? "activated" : "deactivated"}`);
  };

  if (loading) return <div className="text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Manage Alerts ({alerts.length})</h2>
      <div className="space-y-3">
        {alerts.map((a) => (
          <Card key={a.id} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm">{a.title}</h4>
                    <Badge className={a.is_active ? "bg-success/20 text-success text-[10px]" : "bg-muted text-muted-foreground text-[10px]"}>
                      {a.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{a.description}</p>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>{a.region}</span>
                    <span>Confidence: {a.confidence}%</span>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => toggleAlert(a.id, a.is_active)}>
                  {a.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {alerts.length === 0 && <p className="text-center text-muted-foreground py-8">No alerts configured</p>}
      </div>
    </div>
  );
};

export default AdminAlerts;
