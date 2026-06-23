import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import DashboardSection from "@/components/DashboardSection";
import SymptomReportSection from "@/components/SymptomReportSection";
import OutbreakMapSection from "@/components/OutbreakMapSection";
import AlertsSection from "@/components/AlertsSection";
import FooterSection from "@/components/FooterSection";
import AIChatbot from "@/components/AIChatbot";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <DashboardSection />
      <SymptomReportSection />
      <OutbreakMapSection />
      <AlertsSection />
      <FooterSection />
      <AIChatbot />
    </div>
  );
};

export default Index;
