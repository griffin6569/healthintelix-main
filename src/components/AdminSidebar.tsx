import { useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3, FileText, AlertTriangle, Users, Download, ShieldCheck,
  Globe, Database, Shield, ArrowLeft, Map, Plug, BookOpen,
  Cloud, Radio, Package, Globe2, Activity, HeartPulse,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const mainItems = [
  { title: "Overview", url: "/admin", icon: BarChart3 },
  { title: "Symptom Reports", url: "/admin/reports", icon: FileText },
  { title: "Alerts", url: "/admin/alerts", icon: AlertTriangle },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Export", url: "/admin/export", icon: Download },
];

const intelligenceItems = [
  { title: "Verification Queue", url: "/admin/intelligence", icon: ShieldCheck },
  { title: "Sources", url: "/admin/intelligence/sources", icon: Globe },
  { title: "Pipeline", url: "/admin/intelligence/pipeline", icon: Database },
];

const infrastructureItems = [
  { title: "Data Sources", url: "/admin/infra/sources", icon: Plug },
  { title: "Infrastructure Map", url: "/admin/infra/map", icon: Map },
  { title: "Documentation", url: "/admin/docs", icon: BookOpen },
];

const intelligenceAdvancedItems = [
  { title: "Executive Overview", url: "/admin/executive", icon: Activity },
  { title: "Weather & Disease", url: "/admin/weather", icon: Cloud },
  { title: "Social Signals", url: "/admin/social-signals", icon: Radio },
  { title: "Supply Chain", url: "/admin/supply-chain", icon: Package },
  { title: "Cross-Border Alerts", url: "/admin/cross-border", icon: Globe2 },
  { title: "DHIS2 / Facilities", url: "/admin/dhis2", icon: HeartPulse },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;
  const isIntelligenceActive = intelligenceItems.some((i) => isActive(i.url));

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="border-b border-border p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold truncate">
                Health<span className="text-gradient-primary">Intelix</span>
              </span>
              <Badge className="bg-primary/20 text-primary text-[9px] w-fit">ADMIN</Badge>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/60">
            {!collapsed && "Management"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-secondary/80"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/60">
            {!collapsed && "Health Intelligence"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {intelligenceItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-secondary/80"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/60">
            {!collapsed && "East Africa Intelligence"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {intelligenceAdvancedItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-secondary/80"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/60">
            {!collapsed && "Infrastructure"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {infrastructureItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-secondary/80"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/")}
          className="w-full justify-start text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {!collapsed && <span className="text-xs">Back to App</span>}
        </Button>
        {!collapsed && user && (
          <p className="text-[10px] text-muted-foreground truncate px-2 mt-1">{user.email}</p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
