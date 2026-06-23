import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

const AdminUsers = () => {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("profiles").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { if (data) setProfiles(data); setLoading(false); });
  }, []);

  const promoteToAdmin = async (userId: string) => {
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "admin" as any });
    if (error) {
      toast.error(error.message.includes("duplicate") ? "User is already an admin" : error.message);
    } else {
      toast.success("User promoted to admin");
    }
  };

  if (loading) return <div className="text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">User Management ({profiles.length})</h2>
      <div className="space-y-3">
        {profiles.map((p) => (
          <Card key={p.id} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="font-medium text-sm">{p.full_name || "Unnamed"}</div>
                  <div className="text-xs text-muted-foreground">{p.email}</div>
                  <div className="text-[10px] text-muted-foreground">Joined {new Date(p.created_at).toLocaleDateString()}</div>
                </div>
                <Button size="sm" variant="outline" className="text-xs" onClick={() => promoteToAdmin(p.id)}>
                  <UserPlus className="h-3 w-3 mr-1" /> Make Admin
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {profiles.length === 0 && <p className="text-center text-muted-foreground py-8">No users registered yet</p>}
      </div>
    </div>
  );
};

export default AdminUsers;
