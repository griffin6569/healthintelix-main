import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Package, AlertTriangle, Thermometer, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function AdminSupplyChain() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    item_name: "", category: "medicine", facility_name: "", facility_type: "hospital",
    location: "", county: "", current_stock: 0, minimum_stock: 0, maximum_stock: 0,
    unit: "units", cold_chain_required: false, cold_chain_status: "N/A",
  });

  const { data: items, refetch } = useQuery({
    queryKey: ["supply-chain"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("supply_chain_items")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const handleAdd = async () => {
    const status = form.current_stock <= form.minimum_stock ? "critical"
      : form.current_stock <= form.minimum_stock * 1.5 ? "low" : "adequate";

    const { error } = await supabase.from("supply_chain_items").insert({ ...form, status });
    if (error) toast.error(error.message);
    else {
      toast.success("Item added");
      setDialogOpen(false);
      refetch();
    }
  };

  const seedDemoData = async () => {
    const demoItems = [
      { item_name: "Artemisinin (ACT)", category: "medicine", facility_name: "Kenyatta National Hospital", facility_type: "hospital", location: "Nairobi", county: "Nairobi", current_stock: 2500, minimum_stock: 1000, maximum_stock: 5000, unit: "doses", status: "adequate" },
      { item_name: "ORS Sachets", category: "medicine", facility_name: "Coast General Hospital", facility_type: "hospital", location: "Mombasa", county: "Mombasa", current_stock: 150, minimum_stock: 500, maximum_stock: 2000, unit: "sachets", status: "critical" },
      { item_name: "COVID-19 Vaccine (Pfizer)", category: "vaccine", facility_name: "Kisumu County Depot", facility_type: "depot", location: "Kisumu", county: "Kisumu", current_stock: 800, minimum_stock: 500, maximum_stock: 3000, unit: "doses", cold_chain_required: true, cold_chain_status: "operational", status: "adequate" },
      { item_name: "Cholera Vaccine (OCV)", category: "vaccine", facility_name: "Garissa Sub-County Hospital", facility_type: "hospital", location: "Garissa", county: "Garissa", current_stock: 50, minimum_stock: 200, maximum_stock: 1000, unit: "doses", cold_chain_required: true, cold_chain_status: "degraded", status: "critical" },
      { item_name: "IV Fluids (Ringer's Lactate)", category: "supplies", facility_name: "Nakuru Level 5 Hospital", facility_type: "hospital", location: "Nakuru", county: "Nakuru", current_stock: 300, minimum_stock: 200, maximum_stock: 800, unit: "bags", status: "adequate" },
      { item_name: "Rapid Diagnostic Test (Malaria)", category: "diagnostics", facility_name: "Turkana Health Centre", facility_type: "health_center", location: "Lodwar", county: "Turkana", current_stock: 20, minimum_stock: 100, maximum_stock: 500, unit: "kits", status: "critical" },
      { item_name: "Mosquito Nets (LLIN)", category: "supplies", facility_name: "Eldoret Distribution Hub", facility_type: "depot", location: "Eldoret", county: "Uasin Gishu", current_stock: 4200, minimum_stock: 2000, maximum_stock: 10000, unit: "nets", status: "adequate" },
      { item_name: "Tetanus Vaccine", category: "vaccine", facility_name: "Machakos County Hospital", facility_type: "hospital", location: "Machakos", county: "Machakos", current_stock: 180, minimum_stock: 150, maximum_stock: 600, unit: "doses", cold_chain_required: true, cold_chain_status: "operational", status: "low" },
    ];
    for (const item of demoItems) {
      await supabase.from("supply_chain_items").insert(item);
    }
    toast.success("Demo supply chain data loaded");
    refetch();
  };

  const critical = items?.filter((i) => i.status === "critical").length ?? 0;
  const low = items?.filter((i) => i.status === "low").length ?? 0;
  const coldChainIssues = items?.filter((i) => i.cold_chain_required && i.cold_chain_status !== "operational").length ?? 0;

  const categoryChart = items?.reduce((acc: any[], i) => {
    const existing = acc.find((e) => e.category === i.category);
    if (existing) { existing.total++; if (i.status === "critical") existing.critical++; }
    else acc.push({ category: i.category, total: 1, critical: i.status === "critical" ? 1 : 0 });
    return acc;
  }, []) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Supply Chain Tracker</h1>
          <p className="text-muted-foreground text-sm">Medicine, vaccine, and medical supply inventory across East Africa</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={seedDemoData}>
            <RefreshCw className="h-4 w-4 mr-2" /> Load Demo Data
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Item</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Supply Chain Item</DialogTitle></DialogHeader>
              <div className="grid gap-3">
                <div><Label>Item Name</Label><Input value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="medicine">Medicine</SelectItem>
                        <SelectItem value="vaccine">Vaccine</SelectItem>
                        <SelectItem value="supplies">Supplies</SelectItem>
                        <SelectItem value="diagnostics">Diagnostics</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Facility</Label><Input value={form.facility_name} onChange={(e) => setForm({ ...form, facility_name: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Current Stock</Label><Input type="number" value={form.current_stock} onChange={(e) => setForm({ ...form, current_stock: Number(e.target.value) })} /></div>
                  <div><Label>Min Stock</Label><Input type="number" value={form.minimum_stock} onChange={(e) => setForm({ ...form, minimum_stock: Number(e.target.value) })} /></div>
                  <div><Label>Max Stock</Label><Input type="number" value={form.maximum_stock} onChange={(e) => setForm({ ...form, maximum_stock: Number(e.target.value) })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
                  <div><Label>County</Label><Input value={form.county} onChange={(e) => setForm({ ...form, county: e.target.value })} /></div>
                </div>
                <Button onClick={handleAdd}>Add Item</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Package className="h-8 w-8 text-primary" />
            <div><p className="text-2xl font-bold">{items?.length ?? 0}</p><p className="text-xs text-muted-foreground">Total Items Tracked</p></div>
          </CardContent>
        </Card>
        <Card className="border-destructive/30">
          <CardContent className="pt-4 flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <div><p className="text-2xl font-bold text-destructive">{critical}</p><p className="text-xs text-muted-foreground">Critical Stock</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Package className="h-8 w-8 text-yellow-500" />
            <div><p className="text-2xl font-bold text-yellow-600">{low}</p><p className="text-xs text-muted-foreground">Low Stock</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <Thermometer className="h-8 w-8 text-blue-500" />
            <div><p className="text-2xl font-bold">{coldChainIssues}</p><p className="text-xs text-muted-foreground">Cold Chain Issues</p></div>
          </CardContent>
        </Card>
      </div>

      {categoryChart.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Inventory by Category</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryChart}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="critical" name="Critical" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Items Table */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Inventory Details</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Facility</TableHead>
                <TableHead>Stock Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Cold Chain</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items?.map((item) => {
                const stockPct = item.maximum_stock ? Math.round((item.current_stock / item.maximum_stock) * 100) : 0;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-sm">{item.item_name}</TableCell>
                    <TableCell><Badge variant="outline" className="capitalize text-[10px]">{item.category}</Badge></TableCell>
                    <TableCell>
                      <div><span className="text-sm">{item.facility_name}</span><br /><span className="text-[10px] text-muted-foreground">{item.location}, {item.county}</span></div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 min-w-[120px]">
                        <div className="flex justify-between text-[10px]">
                          <span>{item.current_stock} {item.unit}</span><span>{stockPct}%</span>
                        </div>
                        <Progress value={stockPct} className="h-1.5" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.status === "critical" ? "destructive" : item.status === "low" ? "default" : "secondary"}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.cold_chain_required ? (
                        <Badge variant={item.cold_chain_status === "operational" ? "secondary" : "destructive"} className="text-[10px]">
                          {item.cold_chain_status}
                        </Badge>
                      ) : <span className="text-xs text-muted-foreground">N/A</span>}
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!items || items.length === 0) && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No supply chain data. Click "Load Demo Data" or "Add Item".</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
