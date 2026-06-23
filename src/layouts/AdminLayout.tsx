import { ReactNode, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { toast } from "sonner";
import AppLogo from "@/components/AppLogo";

const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAdmin) {
      navigate("/");
      toast.error("Access denied. Admin privileges required.");
    }
  }, [loading, isAdmin, navigate]);

  if (loading) return null;

  if (!isAdmin) return null;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-40 px-4 gap-3">
            <SidebarTrigger className="shrink-0" />
            <div className="flex items-center gap-2">
              <AppLogo size="sm" showText={false} markClassName="h-8 w-8 rounded-xl" />
              <span className="text-sm font-semibold hidden sm:inline">Admin Dashboard</span>
            </div>
            <div className="ml-auto text-xs text-muted-foreground hidden sm:block">{user?.email}</div>
          </header>
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
