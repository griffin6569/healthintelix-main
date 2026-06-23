import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { useAuth } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/layouts/AdminLayout";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import Intelligence from "./pages/Intelligence.tsx";
import AdminOverview from "./pages/admin/AdminOverview.tsx";
import AdminReports from "./pages/admin/AdminReports.tsx";
import AdminAlerts from "./pages/admin/AdminAlerts.tsx";
import AdminUsers from "./pages/admin/AdminUsers.tsx";
import AdminExport from "./pages/admin/AdminExport.tsx";
import AdminIntelligence from "./pages/AdminIntelligence.tsx";
import AdminSources from "./pages/admin/AdminSources.tsx";
import AdminPipeline from "./pages/admin/AdminPipeline.tsx";
import AdminDataSources from "./pages/admin/AdminDataSources.tsx";
import AdminInfraMap from "./pages/admin/AdminInfraMap.tsx";
import AdminDocs from "./pages/admin/AdminDocs.tsx";
import AdminWeather from "./pages/admin/AdminWeather.tsx";
import AdminSocialSignals from "./pages/admin/AdminSocialSignals.tsx";
import AdminSupplyChain from "./pages/admin/AdminSupplyChain.tsx";
import AdminCrossBorder from "./pages/admin/AdminCrossBorder.tsx";
import AdminExecutiveDashboard from "./pages/admin/AdminExecutiveDashboard.tsx";
import AdminDHIS2 from "./pages/admin/AdminDHIS2.tsx";
import NotFound from "./pages/NotFound.tsx";
import PWAInstallPrompt from "./components/PWAInstallPrompt.tsx";
import AppSplashScreen from "./components/AppSplashScreen.tsx";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { loading } = useAuth();

  if (loading) {
    return <AppSplashScreen />;
  }

  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
      <Route path="/intelligence" element={<ProtectedRoute><Intelligence /></ProtectedRoute>} />

      {/* Admin routes with sidebar layout */}
      <Route path="/admin" element={<ProtectedRoute><AdminLayout><AdminOverview /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute><AdminLayout><AdminReports /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/alerts" element={<ProtectedRoute><AdminLayout><AdminAlerts /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><AdminLayout><AdminUsers /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/export" element={<ProtectedRoute><AdminLayout><AdminExport /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/intelligence" element={<ProtectedRoute><AdminLayout><AdminIntelligence /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/intelligence/sources" element={<ProtectedRoute><AdminLayout><AdminSources /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/intelligence/pipeline" element={<ProtectedRoute><AdminLayout><AdminPipeline /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/infra/sources" element={<ProtectedRoute><AdminLayout><AdminDataSources /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/infra/map" element={<ProtectedRoute><AdminLayout><AdminInfraMap /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/docs" element={<ProtectedRoute><AdminLayout><AdminDocs /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/weather" element={<ProtectedRoute><AdminLayout><AdminWeather /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/social-signals" element={<ProtectedRoute><AdminLayout><AdminSocialSignals /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/supply-chain" element={<ProtectedRoute><AdminLayout><AdminSupplyChain /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/cross-border" element={<ProtectedRoute><AdminLayout><AdminCrossBorder /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/executive" element={<ProtectedRoute><AdminLayout><AdminExecutiveDashboard /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/dhis2" element={<ProtectedRoute><AdminLayout><AdminDHIS2 /></AdminLayout></ProtectedRoute>} />

      <Route path="*" element={<ProtectedRoute><NotFound /></ProtectedRoute>} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <PWAInstallPrompt />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
