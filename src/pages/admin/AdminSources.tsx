import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Globe } from "lucide-react";
import { toast } from "sonner";

type Source = {
  id: string; name: string; url: string; source_type: string;
  trust_level: string; is_active: boolean; last_fetched_at: string | null;
};

const AdminSources = () => {
  const [sources, setSources] = useState<Source[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newSource, setNewSource] = useState({ name: "", url: "", source_type: "web_news", trust_level: "medium" });

  useEffect(() => { fetchSources(); }, []);

  const fetchSources = async () => {
    const { data } = await supabase.from("intelligence_sources").select("*").order("name");
    if (data) setSources(data as Source[]);
  };

  const addSource = async () => {
    if (!newSource.name || !newSource.url) return;
    const { error } = await supabase.from("intelligence_sources").insert(newSource);
    if (error) { toast.error("Failed to add source"); } else {
      toast.success("Source added");
      setNewSource({ name: "", url: "", source_type: "web_news", trust_level: "medium" });
      setShowAdd(false); fetchSources();
    }
  };

  const toggleSource = async (id: string, active: boolean) => {
    await supabase.from("intelligence_sources").update({ is_active: !active }).eq("id", id);
    fetchSources();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Intelligence Sources</h2>
        <Button size="sm" variant="outline" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4 mr-1" /> Add Source
        </Button>
      </div>

      {showAdd && (
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="pb-3"><CardTitle className="text-sm">Add Intelligence Source</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Input placeholder="Source name" value={newSource.name} onChange={(e) => setNewSource({ ...newSource, name: e.target.value })} className="bg-secondary border-border text-sm" />
              <Input placeholder="Source URL" value={newSource.url} onChange={(e) => setNewSource({ ...newSource, url: e.target.value })} className="bg-secondary border-border text-sm" />
              <Select value={newSource.source_type} onValueChange={(v) => setNewSource({ ...newSource, source_type: v })}>
                <SelectTrigger className="bg-secondary border-border text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="government">Government / Public Health</SelectItem>
                  <SelectItem value="international_health">International Health Authority</SelectItem>
                  <SelectItem value="surveillance_bulletin">Surveillance Bulletin</SelectItem>
                  <SelectItem value="major_media">Major Trusted Media</SelectItem>
                  <SelectItem value="regional_health">Regional Health Notice</SelectItem>
                  <SelectItem value="hospital_announcement">Hospital Announcement</SelectItem>
                  <SelectItem value="web_news">Web News</SelectItem>
                </SelectContent>
              </Select>
              <Select value={newSource.trust_level} onValueChange={(v) => setNewSource({ ...newSource, trust_level: v })}>
                <SelectTrigger className="bg-secondary border-border text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="highest">Highest (Government)</SelectItem>
                  <SelectItem value="high">High (International)</SelectItem>
                  <SelectItem value="medium">Medium (Major Media)</SelectItem>
                  <SelectItem value="low">Low (Other)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addSource}><Plus className="h-4 w-4 mr-1" /> Add</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {sources.map((source) => (
          <Card key={source.id} className="bg-gradient-card border-border shadow-card">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Globe className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm font-semibold">{source.name}</span>
                  <Badge variant="outline" className="text-[10px]">{source.source_type}</Badge>
                  <Badge variant="outline" className="text-[10px]">{source.trust_level}</Badge>
                  {!source.is_active && <Badge variant="outline" className="text-[10px] text-destructive">Disabled</Badge>}
                </div>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline truncate block">{source.url}</a>
                {source.last_fetched_at && <span className="text-[10px] text-muted-foreground">Last fetched: {new Date(source.last_fetched_at).toLocaleString()}</span>}
              </div>
              <Button variant="outline" size="sm" onClick={() => toggleSource(source.id, source.is_active)}>
                {source.is_active ? "Disable" : "Enable"}
              </Button>
            </CardContent>
          </Card>
        ))}
        {sources.length === 0 && <p className="text-center text-muted-foreground py-8">No sources configured yet.</p>}
      </div>
    </div>
  );
};

export default AdminSources;
