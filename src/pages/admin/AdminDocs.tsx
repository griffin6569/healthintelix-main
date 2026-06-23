import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  FileText, Database, Shield, Globe, Cpu, Map, BarChart3, Users,
  Cloud, Radio, Package, Globe2, HeartPulse, Activity, AlertTriangle,
  Lock, Layers, Zap, Eye, Bell, MessageSquare, Thermometer,
} from "lucide-react";

const DocSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h3 className="font-semibold text-base mb-2">{title}</h3>
    {children}
  </div>
);

const CodeBlock = ({ children }: { children: string }) => (
  <pre className="bg-secondary/50 p-3 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre-wrap">{children}</pre>
);

const FeatureCard = ({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) => (
  <div className="flex gap-3 p-3 rounded-lg bg-secondary/50">
    <Icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
    <div>
      <p className="font-medium text-sm">{title}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </div>
  </div>
);

const TableSchema = ({ name, desc, fields }: { name: string; desc: string; fields: string[] }) => (
  <div className="p-3 rounded-lg bg-secondary/50">
    <div className="flex items-center gap-2 mb-2">
      <Badge className="bg-primary/20 text-primary text-[10px]">TABLE</Badge>
      <span className="font-mono font-semibold text-sm">{name}</span>
    </div>
    <p className="text-xs text-muted-foreground mb-2">{desc}</p>
    <ul className="text-xs text-muted-foreground space-y-0.5 pl-3">
      {fields.map((f, i) => <li key={i} className="font-mono text-[11px]">{f}</li>)}
    </ul>
  </div>
);

const RLSRow = ({ table, read, write }: { table: string; read: string; write: string }) => (
  <div className="p-2 rounded bg-secondary/50 flex items-start gap-3">
    <code className="text-primary text-xs font-mono min-w-[190px]">{table}</code>
    <div className="text-xs text-muted-foreground">
      <p>Read: {read}</p>
      <p>Write: {write}</p>
    </div>
  </div>
);

const ApiEndpoint = ({ name, method, desc, body, response }: {
  name: string; method: string; desc: string; body: string; response: string;
}) => (
  <div className="p-3 rounded-lg bg-secondary/50">
    <div className="flex items-center gap-2 mb-2">
      <Badge className="bg-primary/20 text-primary text-[10px]">{method}</Badge>
      <code className="font-mono font-semibold text-sm">{name}</code>
    </div>
    <p className="text-xs text-muted-foreground mb-2">{desc}</p>
    <div className="space-y-1">
      <p className="text-[10px] text-muted-foreground font-medium">Request Body:</p>
      <pre className="bg-background/50 p-2 rounded text-[11px] font-mono overflow-x-auto">{body}</pre>
      <p className="text-[10px] text-muted-foreground font-medium mt-1">Response:</p>
      <pre className="bg-background/50 p-2 rounded text-[11px] font-mono overflow-x-auto">{response}</pre>
    </div>
  </div>
);

const AdminDocs = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">System Documentation</h2>
        <p className="text-sm text-muted-foreground">HealthIntelix — East Africa Health Intelligence Platform — Complete Technical Reference</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-secondary border border-border flex-wrap h-auto p-1">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="features" className="text-xs">All Features</TabsTrigger>
          <TabsTrigger value="architecture" className="text-xs">Architecture</TabsTrigger>
          <TabsTrigger value="database" className="text-xs">Database</TabsTrigger>
          <TabsTrigger value="eastafrica" className="text-xs">East Africa Module</TabsTrigger>
          <TabsTrigger value="integration" className="text-xs">Integration</TabsTrigger>
          <TabsTrigger value="security" className="text-xs">Security</TabsTrigger>
          <TabsTrigger value="api" className="text-xs">API Reference</TabsTrigger>
          <TabsTrigger value="userguide" className="text-xs">User Guide</TabsTrigger>
        </TabsList>

        {/* ── OVERVIEW ── */}
        <TabsContent value="overview">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Platform Overview</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4 text-sm leading-relaxed">
                  <DocSection title="HealthIntelix — East Africa Health Intelligence Platform">
                    <p className="text-muted-foreground">
                      HealthIntelix is an AI-powered public health intelligence platform designed for <strong>early outbreak detection</strong>,
                      <strong> resource coordination</strong>, <strong>community engagement</strong>, and <strong>decision support</strong> across
                      East Africa (Kenya, Uganda, Tanzania, Rwanda). It serves government health officials, NGOs & humanitarian organizations,
                      healthcare facilities, and the general public.
                    </p>
                  </DocSection>

                  <Separator />

                  <DocSection title="Target Users">
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { role: "Government Health Officials", desc: "Executive dashboards, cross-border alerts, DHIS2 facility data, policy decision support" },
                        { role: "NGOs & Humanitarian Orgs", desc: "Supply chain monitoring, outbreak tracking, resource deployment intelligence" },
                        { role: "Healthcare Facilities", desc: "DHIS2 integration, supply chain status, disease trend awareness" },
                        { role: "General Public", desc: "Verified health reports, symptom reporting, AI health chatbot, outbreak alerts" },
                      ].map(u => (
                        <div key={u.role} className="p-3 rounded-lg bg-secondary/50">
                          <p className="font-medium text-xs">{u.role}</p>
                          <p className="text-[11px] text-muted-foreground mt-1">{u.desc}</p>
                        </div>
                      ))}
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Core Value Propositions">
                    <div className="grid gap-2">
                      {[
                        { icon: Zap, title: "Early Outbreak Detection", desc: "AI-driven signal extraction from news, social media, weather patterns, and facility data to detect outbreaks before they spread." },
                        { icon: Package, title: "Resource Coordination", desc: "Real-time supply chain monitoring across facilities with stock-level tracking, cold chain management, and shortage alerts." },
                        { icon: Users, title: "Community Engagement", desc: "Citizen symptom reporting, AI health chatbot, and publicly verified intelligence reports in plain language." },
                        { icon: Activity, title: "Decision Support", desc: "Executive dashboards combining all data sources into unified threat assessments with actionable recommendations." },
                      ].map(v => <FeatureCard key={v.title} {...v} />)}
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Technology Stack">
                    <div className="flex flex-wrap gap-2">
                      {[
                        "React 18", "TypeScript 5", "Tailwind CSS v3", "Vite 5", "Supabase (PostgreSQL)",
                        "Deno Edge Functions", "Leaflet Maps", "Recharts", "TanStack React Query",
                        "Lovable AI Gateway", "OpenMeteo API", "DHIS2 API",
                      ].map(t => (
                        <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                      ))}
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Coverage Area">
                    <p className="text-muted-foreground">
                      The platform monitors <strong>10 locations</strong> across 4 East African countries:
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="p-2 bg-secondary/50 rounded-lg">
                        <p className="text-xs font-medium">🇰🇪 Kenya</p>
                        <p className="text-[11px] text-muted-foreground">Nairobi, Mombasa, Kisumu, Nakuru, Eldoret, Garissa, Turkana</p>
                      </div>
                      <div className="p-2 bg-secondary/50 rounded-lg">
                        <p className="text-xs font-medium">🇺🇬 Uganda</p>
                        <p className="text-[11px] text-muted-foreground">Kampala</p>
                      </div>
                      <div className="p-2 bg-secondary/50 rounded-lg">
                        <p className="text-xs font-medium">🇹🇿 Tanzania</p>
                        <p className="text-[11px] text-muted-foreground">Dar es Salaam</p>
                      </div>
                      <div className="p-2 bg-secondary/50 rounded-lg">
                        <p className="text-xs font-medium">🇷🇼 Rwanda</p>
                        <p className="text-[11px] text-muted-foreground">Kigali</p>
                      </div>
                    </div>
                  </DocSection>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── ALL FEATURES ── */}
        <TabsContent value="features">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Complete Feature Reference</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-5 text-sm leading-relaxed">

                  {/* PUBLIC FEATURES */}
                  <div>
                    <h3 className="font-semibold text-base mb-1 flex items-center gap-2">
                      <Eye className="h-4 w-4 text-primary" /> Public-Facing Features
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">Available to all authenticated users at the main app routes.</p>
                  </div>

                  <FeatureCard icon={BarChart3} title="1. Health Dashboard (Home Page)"
                    desc="Landing page with real-time statistics on total symptom reports, active alerts, outbreak regions, and trending diseases. Displays KPI cards and summary widgets. Route: /" />

                  <FeatureCard icon={FileText} title="2. Symptom Reporting"
                    desc="Citizens can submit symptom reports with: symptoms selection (multi-select), severity level (mild/moderate/severe), age range, location, and free-text notes. Reports are tied to the user's account and stored in symptom_reports table. Users can view their own submissions. Route: / (section)" />

                  <FeatureCard icon={Map} title="3. Outbreak Map"
                    desc="Interactive Leaflet map visualization showing: reported symptom clusters, active alert locations with severity-colored markers, and geographic distribution of health events. Route: / (section)" />

                  <FeatureCard icon={Bell} title="4. Health Alerts Feed"
                    desc="Real-time alert feed showing active health alerts with severity badges (critical/high/medium/low), region, confidence scores, and data sources. Only active alerts visible to regular users. Route: / (section)" />

                  <FeatureCard icon={Activity} title="5. Verified Intelligence Reports"
                    desc="Public health intelligence page showing only admin-verified reports. Features: search by disease/location/title, severity filtering, detailed report modal with 'What You Need To Know' plain-language summaries, health guidance, timelines, and source links. Real-time updates via Supabase channels. Route: /intelligence" />

                  <FeatureCard icon={MessageSquare} title="6. AI Health Chatbot"
                    desc="AI-powered conversational health assistant available on the main page. Uses the health-chat edge function to answer citizen health queries. Floating chat widget with message history. Route: / (floating widget)" />

                  <Separator />

                  {/* ADMIN MANAGEMENT */}
                  <div>
                    <h3 className="font-semibold text-base mb-1 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" /> Admin Management (requires admin role)
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">Administrative dashboard with sidebar navigation. Route prefix: /admin</p>
                  </div>

                  <FeatureCard icon={BarChart3} title="7. Admin Overview"
                    desc="Dashboard with KPI cards: Total Reports, Active Alerts, Severe Cases, Total Users. Shows recent symptom reports with severity badges and active alerts list. Route: /admin" />

                  <FeatureCard icon={FileText} title="8. Symptom Reports Management"
                    desc="View all citizen symptom reports across the platform. Admin can review, update status, and delete reports. Filterable by severity and status. Route: /admin/reports" />

                  <FeatureCard icon={AlertTriangle} title="9. Alerts Management"
                    desc="Create, edit, activate/deactivate health alerts. Set severity levels, regions, confidence scores, and data sources. Route: /admin/alerts" />

                  <FeatureCard icon={Users} title="10. User Management"
                    desc="View all registered users with profiles. Manage user roles (admin/moderator/user). View registration dates and email addresses. Route: /admin/users" />

                  <FeatureCard icon={FileText} title="11. Data Export"
                    desc="Export platform data (reports, alerts, intelligence) in various formats for offline analysis and reporting. Route: /admin/export" />

                  <Separator />

                  {/* HEALTH INTELLIGENCE */}
                  <div>
                    <h3 className="font-semibold text-base mb-1 flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" /> Health Intelligence Pipeline
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">AI-powered intelligence gathering, processing, and verification.</p>
                  </div>

                  <FeatureCard icon={Shield} title="12. Intelligence Verification Queue"
                    desc="Admin review workflow for AI-generated intelligence reports. Admins can: verify/reject reports, edit summaries, set audience (public/admin/both), add admin notes, and track verification history. Status flow: draft → under_review → verified/rejected. Route: /admin/intelligence" />

                  <FeatureCard icon={Globe} title="13. Intelligence Sources"
                    desc="Configure and manage data feed sources: WHO, government health ministries, media outlets, surveillance bulletins. Set trust levels (high/medium/low), fetch frequency, and active/inactive status. Route: /admin/intelligence/sources" />

                  <FeatureCard icon={Database} title="14. Intelligence Pipeline"
                    desc="Automated pipeline that: fetches articles from configured sources, extracts health signals using AI (disease, location, severity), clusters related signals into incidents, and generates draft intelligence reports. Triggered manually or on schedule. Route: /admin/intelligence/pipeline" />

                  <Separator />

                  {/* EAST AFRICA MODULE */}
                  <div>
                    <h3 className="font-semibold text-base mb-1 flex items-center gap-2">
                      <Globe2 className="h-4 w-4 text-primary" /> East Africa Intelligence Module
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">Regional disease surveillance, predictive analytics, and resource coordination.</p>
                  </div>

                  <FeatureCard icon={Activity} title="15. Executive Dashboard"
                    desc="Unified command view aggregating all data sources. Features: overall threat level calculator (NORMAL/ELEVATED/CRITICAL), 6 KPI cards (avg disease risk, social signals, supply alerts, cross-border, active alerts, high-risk zones), disease risk trend area chart, signals by platform pie chart, risk hotspots with progress bars, supply chain status summary, and active cross-border alerts. Route: /admin/executive" />

                  <FeatureCard icon={Cloud} title="16. Weather & Disease Correlation"
                    desc="Integrates OpenMeteo API for 10 East African locations. Fetches: temperature (avg/max/min), rainfall, humidity, wind speed. Computes disease risk scores (0-100) for: Malaria (warm + humid + rain), Cholera (heavy rain + warm), Dengue (warm + standing water), Rift Valley Fever (extreme rainfall), Respiratory Infections (cold/dry), Meningitis (hot/dry/dusty). Visualizations: line chart for temperature/rainfall trends, bar chart for risk scores, data table. Route: /admin/weather" />

                  <FeatureCard icon={Radio} title="17. Social Media Signal Monitoring"
                    desc="Scans social media (Twitter/X, Facebook) and news outlets for health-related keywords in English and Swahili. Detects: disease mentions (Cholera, Malaria, Dengue, Measles, Typhoid, COVID-19, RVF, Meningitis), locations (20+ East African cities), severity scoring, confidence assessment. Admin verification workflow: mark signals as verified/unverified. Charts: disease distribution pie chart, severity bar chart. Route: /admin/social-signals" />

                  <FeatureCard icon={Package} title="18. Supply Chain Management"
                    desc="Track medical supply inventory across facilities. Features: item management (name, category, facility, stock levels), stock status auto-calculation (adequate/low/critical based on min/max thresholds), cold chain monitoring (required/active/inactive/broken), progress bars showing stock-to-max ratio, category filtering (medicine/vaccine/equipment/ppe/reagent), facility types (hospital/clinic/health_center/warehouse/pharmacy), add items via dialog form, demo data loader. Charts: stock levels by category bar chart. Route: /admin/supply-chain" />

                  <FeatureCard icon={Globe2} title="19. Cross-Border Alert System"
                    desc="Real-time tracking of disease outbreaks crossing national boundaries. Features: alert creation (title, disease, origin country, affected countries, case/fatality counts, severity, coordinates, source), severity color coding, affected country badges, real-time updates via Supabase broadcast channel, activate/deactivate alerts, demo data with realistic East African scenarios. Route: /admin/cross-border" />

                  <FeatureCard icon={HeartPulse} title="20. DHIS2 / Health Facility Integration"
                    desc="Connects to Kenya's DHIS2 national health information system. Features: facility-level disease reporting (16 counties, 6 diseases), case/suspected/confirmed/death counts, Case Fatality Rate (CFR) calculation, confirmation percentage, charts (cases by county bar chart, disease distribution pie chart), filterable data table by county and disease, CSV export functionality, facility type classification, geographic coordinates. Route: /admin/dhis2" />

                  <Separator />

                  {/* INFRASTRUCTURE */}
                  <div>
                    <h3 className="font-semibold text-base mb-1 flex items-center gap-2">
                      <Map className="h-4 w-4 text-primary" /> Infrastructure Module
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">Government infrastructure monitoring and citizen report fusion.</p>
                  </div>

                  <FeatureCard icon={Database} title="21. External Data Sources"
                    desc="Registry of connected government and third-party data sources. Configure: API endpoints, authentication types (none/API key/bearer), data formats (API/file/GeoJSON), sync status tracking. Route: /admin/infra/sources" />

                  <FeatureCard icon={Map} title="22. Infrastructure Map"
                    desc="Interactive Leaflet map showing all infrastructure assets with health-score color coding. Fuses infrastructure data with citizen reports using Haversine distance calculation for proximity matching. Route: /admin/infra/map" />

                  <FeatureCard icon={FileText} title="23. Technical Documentation"
                    desc="This page — comprehensive system documentation with tabbed sections covering overview, features, architecture, database schema, security model, API reference, and user guides. Route: /admin/docs" />
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── ARCHITECTURE ── */}
        <TabsContent value="architecture">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">System Architecture</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4 text-sm leading-relaxed">
                  <DocSection title="High-Level Architecture">
                    <CodeBlock>{`┌─────────────────────────────────────────────────────────────┐
│                    CLIENT (React SPA)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │  Public   │  │  Admin   │  │ Intel    │  │  AI Chat   │  │
│  │  Pages    │  │  Dashboard│  │ Reports  │  │  Widget    │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └─────┬──────┘  │
│       └──────────────┴─────────────┴──────────────┘          │
│                         Supabase JS Client                   │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTPS + JWT
┌─────────────────────────┴───────────────────────────────────┐
│                    SUPABASE BACKEND                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  PostgreSQL   │  │  Auth (JWT)  │  │  Edge Functions  │   │
│  │  + RLS        │  │  + Roles     │  │  (Deno Runtime)  │   │
│  └──────┬───────┘  └──────────────┘  └────────┬─────────┘   │
│         │                                      │             │
│  ┌──────┴───────┐                    ┌─────────┴──────────┐  │
│  │  18 Tables    │                    │  5 Edge Functions  │  │
│  │  RLS Policies │                    │  External API calls│  │
│  │  Triggers     │                    │  AI Gateway        │  │
│  └──────────────┘                    └────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          │
       ┌──────────────────┼──────────────────┐
       ▼                  ▼                  ▼
  ┌──────────┐     ┌──────────┐      ┌──────────┐
  │ OpenMeteo │     │  DHIS2   │      │ Lovable  │
  │ Weather   │     │  Health  │      │ AI GW    │
  │ API       │     │  System  │      │          │
  └──────────┘     └──────────┘      └──────────┘`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="Data Flow Pipelines">
                    <div className="space-y-3">
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-medium text-xs mb-1">1. Weather → Disease Risk Pipeline</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          OpenMeteo API → weather-disease-sync → weather_data table → Executive Dashboard
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Fetches 7 days of weather for 10 locations, computes risk scores using disease-specific thresholds, upserts with conflict on location+date.
                        </p>
                      </div>
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-medium text-xs mb-1">2. Social Signal Pipeline</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          Social/News Sources → social-signal-scan → social_media_signals → Admin Review → Verified
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Scans for disease keywords in English/Swahili, scores severity and confidence, stores for admin verification.
                        </p>
                      </div>
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-medium text-xs mb-1">3. Intelligence Pipeline</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          Sources → intelligence-pipeline → ingested_articles → extracted_signals → incident_clusters → intelligence_reports
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Full AI-driven pipeline: fetch articles, extract signals, cluster incidents, generate reports, queue for admin verification.
                        </p>
                      </div>
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-medium text-xs mb-1">4. DHIS2 Facility Data Pipeline</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          DHIS2 API → dhis2-sync → dhis2_facility_data → Analytics Dashboard
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Syncs facility-level disease data (16 Kenyan counties, 6 diseases), stores case/confirmed/death counts for trend analysis.
                        </p>
                      </div>
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-medium text-xs mb-1">5. Infrastructure Sync Pipeline</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          Govt APIs/GeoJSON → sync-infrastructure → infrastructure_assets → Map Visualization
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Transform → Validate coordinates → Confidence scoring → Deduplication → Upsert → Log results.
                        </p>
                      </div>
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Frontend Architecture">
                    <CodeBlock>{`src/
├── pages/
│   ├── Index.tsx              # Public landing page
│   ├── Auth.tsx               # Login/signup
│   ├── Intelligence.tsx       # Public verified reports
│   ├── admin/
│   │   ├── AdminOverview.tsx        # Admin dashboard
│   │   ├── AdminReports.tsx         # Symptom reports mgmt
│   │   ├── AdminAlerts.tsx          # Alerts management
│   │   ├── AdminUsers.tsx           # User management
│   │   ├── AdminExport.tsx          # Data export
│   │   ├── AdminExecutiveDashboard  # Unified overview
│   │   ├── AdminWeather.tsx         # Weather & disease
│   │   ├── AdminSocialSignals.tsx   # Social monitoring
│   │   ├── AdminSupplyChain.tsx     # Supply chain
│   │   ├── AdminCrossBorder.tsx     # Cross-border alerts
│   │   ├── AdminDHIS2.tsx           # DHIS2 facilities
│   │   ├── AdminInfraMap.tsx        # Infrastructure map
│   │   └── AdminDocs.tsx            # This documentation
├── components/
│   ├── Navbar.tsx, HeroSection.tsx, etc.  # Public components
│   ├── AdminSidebar.tsx                    # Admin navigation
│   ├── ProtectedRoute.tsx                  # Auth guard
│   └── AIChatbot.tsx                       # Chat widget
├── hooks/
│   └── useAuth.tsx            # Auth context + role mgmt
└── integrations/supabase/     # Auto-generated client`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="Threat Level Calculation (Executive Dashboard)">
                    <p className="text-muted-foreground mb-2">The unified threat level is computed from multiple signals:</p>
                    <CodeBlock>{`Score Calculation:
  IF avg_disease_risk >= 60  → +3 points
  IF avg_disease_risk >= 40  → +1 point
  IF critical_cross_border >= 3 → +3 points
  IF critical_cross_border >= 1 → +1 point
  IF critical_supply >= 5    → +2 points
  IF critical_supply >= 2    → +1 point
  IF unverified_signals >= 10 → +2 points
  IF unverified_signals >= 5  → +1 point

Result:
  Score >= 7 → CRITICAL (red)
  Score >= 4 → ELEVATED (amber)
  Score < 4  → NORMAL (green)`}</CodeBlock>
                  </DocSection>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── DATABASE ── */}
        <TabsContent value="database">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Database Schema (18 Tables)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-3 text-sm">
                  <p className="text-xs text-muted-foreground mb-3">All tables use UUID primary keys with gen_random_uuid() defaults. Timestamps use timestamptz with now() defaults.</p>

                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">Core Tables</h4>

                  <TableSchema name="profiles" desc="User profile data, auto-created on signup via handle_new_user() trigger."
                    fields={["id (UUID, PK) — matches auth.users.id", "email (TEXT)", "full_name (TEXT)", "created_at, updated_at (TIMESTAMPTZ)"]} />

                  <TableSchema name="user_roles" desc="Role assignments. Enum: admin | moderator | user. Unique on (user_id, role)."
                    fields={["user_id (UUID) — references auth.users", "role (app_role ENUM)", "Unique constraint on (user_id, role)"]} />

                  <TableSchema name="symptom_reports" desc="Citizen-submitted health symptom reports."
                    fields={["symptoms (TEXT[]) — array of symptom names", "severity (TEXT) — mild/moderate/severe", "age_range (TEXT)", "location (TEXT)", "notes (TEXT)", "user_id (UUID)", "status (TEXT) — pending/reviewed/resolved"]} />

                  <TableSchema name="alerts" desc="Platform-wide health alerts managed by admins."
                    fields={["title (TEXT)", "description (TEXT)", "severity (TEXT) — critical/high/medium/low", "region (TEXT)", "confidence (NUMERIC 0-100)", "sources (TEXT[])", "is_active (BOOLEAN)", "created_by (UUID)"]} />

                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mt-4">Intelligence Pipeline</h4>

                  <TableSchema name="intelligence_sources" desc="Configured data feed sources (WHO, gov, media)."
                    fields={["name (TEXT)", "url (TEXT)", "source_type (TEXT) — web_news/govt/surveillance", "trust_level (TEXT) — high/medium/low", "fetch_frequency_hours (INT)", "is_active (BOOLEAN)", "last_fetched_at (TIMESTAMPTZ)"]} />

                  <TableSchema name="ingested_articles" desc="Raw articles fetched from intelligence sources."
                    fields={["title, url, raw_content, summary_text (TEXT)", "disease_mentioned, location_mentioned (TEXT)", "credibility_level (TEXT)", "processing_status (TEXT) — pending/processed/failed", "source_id (UUID FK → intelligence_sources)"]} />

                  <TableSchema name="extracted_signals" desc="AI-extracted health signals from articles."
                    fields={["outbreak_title, disease_or_syndrome (TEXT)", "affected_location, affected_population (TEXT)", "severity_level (TEXT)", "confidence_score (NUMERIC)", "signal_type (TEXT)", "symptoms_mentioned (TEXT[])", "article_id (UUID FK), cluster_id (UUID FK)"]} />

                  <TableSchema name="incident_clusters" desc="Grouped related signals into incident clusters."
                    fields={["title (TEXT)", "disease, location (TEXT)", "severity_level (TEXT)", "signal_count (INT)", "earliest_date, latest_date (TIMESTAMPTZ)"]} />

                  <TableSchema name="intelligence_reports" desc="Final intelligence reports for admin review and public consumption."
                    fields={["title, ai_summary, public_summary (TEXT)", "severity_level (TEXT)", "status (TEXT) — draft/under_review/verified/rejected", "audience (TEXT) — public/admin/both", "confidence_rating (TEXT)", "affected_location (TEXT)", "latitude, longitude (NUMERIC)", "source_count (INT), sources_used (TEXT[])", "verified_by (UUID), verified_at (TIMESTAMPTZ)", "admin_notes, recommended_interpretation, timeline (TEXT)"]} />

                  <TableSchema name="admin_reviews" desc="Audit trail for admin review actions on reports."
                    fields={["report_id (UUID FK → intelligence_reports)", "admin_id (UUID)", "action (TEXT)", "notes (TEXT)"]} />

                  <TableSchema name="report_status_history" desc="Status change history for reports."
                    fields={["report_id (UUID FK → intelligence_reports)", "previous_status, new_status (TEXT)", "changed_by (UUID)"]} />

                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mt-4">East Africa Module</h4>

                  <TableSchema name="weather_data" desc="Climate data with computed disease risk scores. Unique on (location, date)."
                    fields={["location (TEXT)", "country (TEXT) — default 'Kenya'", "latitude, longitude (NUMERIC)", "date (DATE)", "temperature_avg, temperature_max, temperature_min (NUMERIC)", "rainfall_mm (NUMERIC)", "humidity_avg (NUMERIC)", "wind_speed_avg (NUMERIC)", "disease_risk_score (INT 0-100)", "risk_diseases (TEXT[]) — e.g. ['Malaria','Cholera']"]} />

                  <TableSchema name="social_media_signals" desc="Health signals detected from social media and news."
                    fields={["platform (TEXT) — twitter/news/facebook", "content_snippet (TEXT)", "detected_disease, detected_location (TEXT)", "severity_score (INT)", "confidence (NUMERIC)", "language (TEXT) — en/sw", "keywords_matched (TEXT[])", "source_url (TEXT)", "signal_date (TIMESTAMPTZ)", "is_verified (BOOLEAN)", "verified_by (UUID)"]} />

                  <TableSchema name="supply_chain_items" desc="Medical supply inventory across facilities."
                    fields={["item_name (TEXT)", "category (TEXT) — medicine/vaccine/equipment/ppe/reagent", "facility_name (TEXT)", "facility_type (TEXT) — hospital/clinic/health_center/warehouse/pharmacy", "location, county, country (TEXT)", "latitude, longitude (NUMERIC)", "current_stock, minimum_stock, maximum_stock (INT)", "unit (TEXT)", "status (TEXT) — adequate/low/critical", "cold_chain_required (BOOLEAN)", "cold_chain_status (TEXT) — N/A/active/inactive/broken", "last_restocked, expires_at (TIMESTAMPTZ)"]} />

                  <TableSchema name="cross_border_alerts" desc="Disease outbreaks crossing national boundaries."
                    fields={["title, description (TEXT)", "disease (TEXT)", "origin_country (TEXT)", "affected_countries (TEXT[])", "case_count, fatality_count (INT)", "severity (TEXT)", "latitude, longitude (NUMERIC)", "source (TEXT)", "is_active (BOOLEAN)", "reported_date (TIMESTAMPTZ)"]} />

                  <TableSchema name="dhis2_facility_data" desc="DHIS2 health facility disease reporting data."
                    fields={["facility_name, facility_code (TEXT)", "facility_type (TEXT)", "county, sub_county, ward (TEXT)", "disease (TEXT)", "period (TEXT) — e.g. '2026-W14'", "case_count, suspected_count, confirmed_count, death_count (INT)", "latitude, longitude (NUMERIC)", "org_unit_id, data_element_id (TEXT)", "dhis2_instance (TEXT) — default 'kenya'", "last_synced (TIMESTAMPTZ)"]} />

                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mt-4">Infrastructure Module</h4>

                  <TableSchema name="infrastructure_assets" desc="Government infrastructure assets with health scoring."
                    fields={["name (TEXT)", "type (TEXT) — road/bridge/water/power/sewage/building", "status (TEXT) — operational/degraded/critical/offline", "health_score (INT 0-100)", "latitude, longitude (NUMERIC)", "source_system (TEXT) — krb/county_api/public_works/manual", "external_id (TEXT)", "data_confidence (INT 0-100)", "last_inspection (TIMESTAMPTZ)"]} />

                  <TableSchema name="external_data_sources" desc="Registry of external data source connections."
                    fields={["name, type, endpoint_url (TEXT)", "auth_type (TEXT) — none/api_key/bearer", "is_active (BOOLEAN)", "last_synced (TIMESTAMPTZ)", "records_count (INT)"]} />

                  <TableSchema name="external_sync_logs" desc="Audit log for infrastructure sync operations."
                    fields={["source_id (UUID FK → external_data_sources)", "status (TEXT) — success/failed", "records_processed (INT)", "error_message (TEXT)"]} />
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── EAST AFRICA MODULE ── */}
        <TabsContent value="eastafrica">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe2 className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">East Africa Intelligence Module — Deep Dive</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4 text-sm leading-relaxed">

                  <DocSection title="Disease Risk Algorithm">
                    <p className="text-muted-foreground mb-2">The weather-disease-sync edge function computes risk scores using epidemiological thresholds:</p>
                    <CodeBlock>{`Disease Risk Scoring (max 100):

MALARIA (+35 pts)
  Conditions: rainfall > 5mm AND temp 20-35°C AND humidity > 60%
  Rationale: Anopheles mosquito breeding conditions

CHOLERA (+30 pts)
  Conditions: rainfall > 20mm AND temp > 20°C
  Rationale: Flooding contaminates water supplies

DENGUE (+25 pts)
  Conditions: temp 25-35°C AND rainfall > 3mm AND humidity > 50%
  Rationale: Aedes aegypti mosquito habitat

RIFT VALLEY FEVER (+20 pts)
  Conditions: rainfall > 30mm
  Rationale: Heavy rain creates breeding pools for vectors

RESPIRATORY INFECTIONS (+15 pts)
  Conditions: temp < 15°C OR humidity < 30%
  Rationale: Cold/dry air irritates respiratory tract

MENINGITIS (+20 pts)
  Conditions: temp > 30°C AND humidity < 40% AND rainfall < 1mm
  Rationale: Hot, dry, dusty "meningitis belt" conditions`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="Social Signal Detection">
                    <p className="text-muted-foreground mb-2">Keywords monitored in English and Swahili:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { disease: "Cholera", keywords: "cholera, kipindupindu, diarrhoea outbreak, waterborne" },
                        { disease: "Malaria", keywords: "malaria, homa ya malaria, mosquito outbreak, antimalarial" },
                        { disease: "Dengue", keywords: "dengue, dengue fever, aedes mosquito, hemorrhagic fever" },
                        { disease: "Measles", keywords: "measles, surua, vaccination drive, measles outbreak" },
                        { disease: "Typhoid", keywords: "typhoid, homa ya matumbo, typhoid outbreak" },
                        { disease: "COVID-19", keywords: "covid, corona, sars-cov, covid variant" },
                        { disease: "Rift Valley Fever", keywords: "rift valley fever, rvf, livestock deaths" },
                        { disease: "Meningitis", keywords: "meningitis, neck stiffness outbreak, meningococcal" },
                      ].map(d => (
                        <div key={d.disease} className="p-2 bg-secondary/50 rounded-lg">
                          <p className="text-xs font-medium">{d.disease}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{d.keywords}</p>
                        </div>
                      ))}
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Supply Chain Status Logic">
                    <CodeBlock>{`Stock Status Calculation:
  current_stock <= minimum_stock     → "critical" (red)
  current_stock <= minimum_stock * 2 → "low" (amber)
  current_stock > minimum_stock * 2  → "adequate" (green)

Cold Chain Monitoring:
  cold_chain_required = true
  cold_chain_status: "active" | "inactive" | "broken" | "N/A"
  
Categories tracked:
  medicine, vaccine, equipment, ppe, reagent

Facility types:
  hospital, clinic, health_center, warehouse, pharmacy`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="DHIS2 Integration Details">
                    <p className="text-muted-foreground mb-2">Integration with Kenya's national DHIS2 instance:</p>
                    <CodeBlock>{`Counties covered (16):
  Nairobi, Mombasa, Kisumu, Nakuru, Uasin Gishu, Garissa,
  Turkana, Kilifi, Machakos, Nyeri, Kiambu, Kakamega,
  Bungoma, Migori, Homa Bay, Siaya

Diseases tracked (6):
  Malaria, Cholera, Dysentery, Measles, Typhoid, Tuberculosis

Metrics per facility:
  • case_count — total reported cases
  • suspected_count — suspected but unconfirmed
  • confirmed_count — lab-confirmed cases
  • death_count — reported fatalities

Derived analytics:
  • CFR (Case Fatality Rate) = deaths / cases × 100
  • Confirmation Rate = confirmed / cases × 100
  • Period format: "2026-W14" (ISO week)`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="Cross-Border Alert Protocol">
                    <p className="text-muted-foreground">
                      Cross-border alerts track disease outbreaks that affect or threaten multiple East African countries.
                      Alerts include origin country, affected countries array, case/fatality counts, and geographic coordinates.
                      Real-time updates are broadcast via Supabase channels to all connected admin clients.
                      Severity levels: critical, high, medium, low — each with color-coded display.
                    </p>
                  </DocSection>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── INTEGRATION ── */}
        <TabsContent value="integration">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Integration Guide</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4 text-sm leading-relaxed">
                  <DocSection title="External APIs">
                    <div className="space-y-3">
                      {[
                        { name: "OpenMeteo Weather API", type: "Public (no key)", desc: "Free weather data API used for disease risk correlation. Fetches daily temperature, rainfall, humidity, wind speed. Endpoint: api.open-meteo.com/v1/forecast" },
                        { name: "DHIS2 Health API", type: "Government", desc: "Kenya's national health information system. Currently uses demo instance with fallback to realistic generated data. Ready for production DHIS2 instance connection." },
                        { name: "Lovable AI Gateway", type: "Built-in", desc: "AI model access for health chatbot and intelligence pipeline. Supports GPT-5, Gemini 2.5, and other models without requiring API keys." },
                        { name: "Kenya Roads Board", type: "Government", desc: "Road condition data with surface quality scores, coordinates, and inspection dates. Connected via sync-infrastructure edge function." },
                        { name: "County Infrastructure APIs", type: "County Government", desc: "Water, power, sewage, and building data from county-level APIs." },
                      ].map((src) => (
                        <div key={src.name} className="p-3 rounded-lg bg-secondary/50">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-xs">{src.name}</span>
                            <Badge variant="outline" className="text-[10px]">{src.type}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{src.desc}</p>
                        </div>
                      ))}
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Adding a New Data Source">
                    <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                      <li>Navigate to Admin → Data Sources and click "Add Source"</li>
                      <li>Enter the source name, endpoint URL, data type (API/File/GeoJSON), and authentication method</li>
                      <li>If the source requires an API key, configure it in the backend secrets management</li>
                      <li>Add a new transformation block in the appropriate edge function</li>
                      <li>The sync pipeline will automatically validate, score, and deduplicate incoming records</li>
                      <li>Use "Sync Now" to trigger an initial data pull and verify the integration</li>
                    </ol>
                  </DocSection>

                  <Separator />

                  <DocSection title="Data Transformation Utilities">
                    <CodeBlock>{`transformToAsset(rawData, sourceSystem)
  Maps raw fields to the target table schema

validateCoordinates(lat, lon)
  Ensures valid geographic coordinates (-90 to 90, -180 to 180)

assignConfidenceScore(asset)
  Scores data completeness (0-100) based on available fields

deduplicateByLocation(assets, thresholdKm)
  Removes duplicate records within threshold distance (default 50m)

computeDiseaseRisk(temp, rainfall, humidity)
  Returns { score: 0-100, diseases: string[] }`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="Real-Time Updates">
                    <p className="text-muted-foreground">
                      The platform uses Supabase Realtime channels for live updates:
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground mt-2">
                      <li><code className="text-primary">verified-reports</code> — Intelligence reports table changes → auto-refresh public intelligence page</li>
                      <li><code className="text-primary">cross-border-broadcast</code> — Real-time cross-border alert notifications to admin clients</li>
                    </ul>
                  </DocSection>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── SECURITY ── */}
        <TabsContent value="security">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Security Model</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4 text-sm leading-relaxed">
                  <DocSection title="Authentication">
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      <li>Email + password authentication with email verification required</li>
                      <li>JWT-based session management with automatic token refresh</li>
                      <li>Role-based access control: admin, moderator, user (stored in separate user_roles table)</li>
                      <li>Auto-role assignment via handle_new_user() trigger: all users get 'user' role; designated emails get 'admin'</li>
                      <li>ProtectedRoute component wraps all authenticated routes</li>
                      <li>AuthProvider context provides: user, session, loading, roles, isAdmin, signOut</li>
                    </ul>
                  </DocSection>

                  <Separator />

                  <DocSection title="Row-Level Security (RLS) Policies">
                    <p className="text-muted-foreground mb-2">All 18 tables have RLS enabled. The has_role() SECURITY DEFINER function prevents recursive policy evaluation.</p>
                    <div className="space-y-2">
                      <RLSRow table="profiles" read="Own profile + admins see all" write="Update own only. No direct insert/delete" />
                      <RLSRow table="user_roles" read="Own roles + admins see all" write="Admins only (ALL)" />
                      <RLSRow table="symptom_reports" read="Own reports + admins see all" write="Insert own. Admins update/delete" />
                      <RLSRow table="alerts" read="Active alerts: all users. All: admins" write="Admins only" />
                      <RLSRow table="intelligence_reports" read="Verified: all users. All: admins" write="Admins only" />
                      <RLSRow table="intelligence_sources" read="Active: all users. All: admins" write="Admins only" />
                      <RLSRow table="weather_data" read="All authenticated users" write="Admins only" />
                      <RLSRow table="social_media_signals" read="All authenticated users" write="Admins only" />
                      <RLSRow table="supply_chain_items" read="All authenticated users" write="Admins only" />
                      <RLSRow table="cross_border_alerts" read="Active: all users" write="Admins only" />
                      <RLSRow table="dhis2_facility_data" read="All authenticated users" write="Admins only" />
                      <RLSRow table="infrastructure_assets" read="All authenticated users" write="Admins only" />
                      <RLSRow table="external_data_sources" read="Admins only" write="Admins only" />
                      <RLSRow table="external_sync_logs" read="Admins only" write="Admins only" />
                      <RLSRow table="ingested_articles" read="Admins only" write="Admins only" />
                      <RLSRow table="extracted_signals" read="Admins only" write="Admins only" />
                      <RLSRow table="incident_clusters" read="Admins only" write="Admins only" />
                      <RLSRow table="admin_reviews" read="Admins only" write="Admins only" />
                    </div>
                  </DocSection>

                  <Separator />

                  <DocSection title="Edge Function Security">
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      <li>All sync operations use SUPABASE_SERVICE_ROLE_KEY for database writes</li>
                      <li>CORS headers applied to all responses (including errors)</li>
                      <li>External data validated before database insertion</li>
                      <li>Coordinate validation prevents invalid geospatial data</li>
                      <li>Upsert with conflict keys prevents duplicate records</li>
                      <li>Error handling with detailed logging for debugging</li>
                    </ul>
                  </DocSection>

                  <Separator />

                  <DocSection title="Database Functions & Triggers">
                    <div className="space-y-2">
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-mono text-xs text-primary">has_role(_user_id UUID, _role app_role) → BOOLEAN</p>
                        <p className="text-xs text-muted-foreground mt-1">SECURITY DEFINER function that checks user_roles table. Used in all RLS policies to prevent recursive evaluation.</p>
                      </div>
                      <div className="p-3 bg-secondary/50 rounded-lg">
                        <p className="font-mono text-xs text-primary">handle_new_user() → TRIGGER</p>
                        <p className="text-xs text-muted-foreground mt-1">Fires on auth.users INSERT. Creates profile, assigns 'user' role, auto-assigns 'admin' for designated emails.</p>
                      </div>
                    </div>
                  </DocSection>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── API REFERENCE ── */}
        <TabsContent value="api">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">API Reference — Edge Functions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-3 text-sm">
                  <p className="text-xs text-muted-foreground mb-3">All edge functions are Deno-based and invoked via supabase.functions.invoke(). CORS headers included in all responses.</p>

                  <ApiEndpoint name="weather-disease-sync" method="POST"
                    desc="Fetches weather data from OpenMeteo API for 10 East African locations and computes disease risk scores. Upserts into weather_data table."
                    body='{ "days_back": 7 }'
                    response='{ "success": true, "results": [{ "location": "Nairobi", "records": 7 }, ...] }' />

                  <ApiEndpoint name="social-signal-scan" method="POST"
                    desc="Scans social media and news for health-related signals in English and Swahili. Inserts detected signals into social_media_signals table."
                    body='{}'
                    response='{ "success": true, "signals_detected": 8, "signals_stored": 8, "errors": [] }' />

                  <ApiEndpoint name="dhis2-sync" method="POST"
                    desc="Syncs facility-level disease data from DHIS2 API. Fetches data for 16 Kenyan counties and 6 diseases. Falls back to demo data generation."
                    body='{}'
                    response='{ "success": true, "records_synced": 96, "counties": 16, "diseases": 6 }' />

                  <ApiEndpoint name="sync-infrastructure" method="POST"
                    desc="Syncs infrastructure data from government sources (Kenya Roads Board, county APIs, public works). Transforms, validates, deduplicates, and upserts."
                    body='{ "source_type": "krb" | "county" | "public_works" | "all", "source_id": "uuid (optional)" }'
                    response='{ "success": true, "results": [{ "source": "krb", "processed": 6, "errors": [] }] }' />

                  <ApiEndpoint name="intelligence-pipeline" method="POST"
                    desc="Full AI-driven intelligence pipeline: fetches articles from configured sources, extracts signals using AI, clusters related incidents, generates draft reports."
                    body='{ "source_ids": ["uuid"] (optional) }'
                    response='{ "success": true, "articles": 5, "signals": 3, "clusters": 1, "reports": 1 }' />

                  <ApiEndpoint name="health-chat" method="POST"
                    desc="AI-powered health chatbot. Processes citizen health queries and returns AI-generated responses using Lovable AI Gateway."
                    body='{ "message": "What are the symptoms of malaria?" }'
                    response='{ "reply": "Common symptoms of malaria include..." }' />
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── USER GUIDE ── */}
        <TabsContent value="userguide">
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">User Guide</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4 text-sm leading-relaxed">

                  <DocSection title="Getting Started">
                    <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                      <li><strong>Sign Up:</strong> Navigate to /auth and create an account with email and password. Verify your email before signing in.</li>
                      <li><strong>Explore Dashboard:</strong> The home page shows the health dashboard with statistics, symptom reporting, outbreak map, and alerts.</li>
                      <li><strong>Report Symptoms:</strong> Use the symptom report form to submit health observations. Select symptoms, severity, age range, and location.</li>
                      <li><strong>View Intelligence:</strong> Navigate to /intelligence to see admin-verified health reports written in plain language.</li>
                      <li><strong>Chat with AI:</strong> Use the floating chat widget for health-related questions.</li>
                    </ol>
                  </DocSection>

                  <Separator />

                  <DocSection title="Admin Guide">
                    <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                      <li><strong>Access Admin Panel:</strong> Navigate to /admin (requires admin role). The sidebar provides navigation to all modules.</li>
                      <li><strong>Executive Dashboard (/admin/executive):</strong> Start here for a unified overview. Check threat level, review all KPIs, and identify areas needing attention.</li>
                      <li><strong>Sync Weather Data (/admin/weather):</strong> Click "Sync Weather Data" to fetch the latest climate data and disease risk scores for all monitored locations.</li>
                      <li><strong>Run Signal Scan (/admin/social-signals):</strong> Click "Run Signal Scan" to detect health-related signals from social media and news. Review and verify detected signals.</li>
                      <li><strong>Monitor Supply Chain (/admin/supply-chain):</strong> Add supply items manually or load demo data. Monitor stock levels, cold chain status, and shortage alerts.</li>
                      <li><strong>Track Cross-Border Alerts (/admin/cross-border):</strong> Create alerts for outbreaks crossing national boundaries. Set severity, case counts, and affected countries.</li>
                      <li><strong>Review DHIS2 Data (/admin/dhis2):</strong> Click "Sync DHIS2" to load facility-level disease data. Filter by county and disease, review CFR and confirmation rates.</li>
                      <li><strong>Verify Intelligence (/admin/intelligence):</strong> Review AI-generated reports, add public summaries, set audience, and verify for public release.</li>
                      <li><strong>Manage Users (/admin/users):</strong> View registered users, assign roles (admin/moderator/user).</li>
                    </ol>
                  </DocSection>

                  <Separator />

                  <DocSection title="Admin Navigation Structure">
                    <CodeBlock>{`Admin Sidebar:
├── Management
│   ├── Overview           — KPI dashboard
│   ├── Symptom Reports    — Review citizen reports
│   ├── Alerts             — Manage health alerts
│   ├── Users              — User & role management
│   └── Export             — Data export tools
│
├── Health Intelligence
│   ├── Verification Queue — Review AI-generated reports
│   ├── Sources            — Configure data feeds
│   └── Pipeline           — Run intelligence pipeline
│
├── East Africa Intelligence
│   ├── Executive Overview — Unified command view
│   ├── Weather & Disease  — Climate-disease correlation
│   ├── Social Signals     — Social media monitoring
│   ├── Supply Chain       — Medical supply tracking
│   ├── Cross-Border       — Regional outbreak alerts
│   └── DHIS2 / Facilities — Health facility data
│
└── Infrastructure
    ├── Data Sources       — External source registry
    ├── Infrastructure Map — Asset visualization
    └── Documentation      — This page`}</CodeBlock>
                  </DocSection>

                  <Separator />

                  <DocSection title="Keyboard Shortcuts & Tips">
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      <li>Use the sidebar collapse button to maximize dashboard space</li>
                      <li>"Back to App" button in sidebar footer returns to the public-facing site</li>
                      <li>All data tables support sorting by clicking column headers</li>
                      <li>Charts are interactive — hover for tooltips, click legends to toggle series</li>
                      <li>Refresh buttons on each page fetch the latest data without full page reload</li>
                      <li>The Executive Dashboard "Refresh" button reloads all data sources simultaneously</li>
                    </ul>
                  </DocSection>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
};

export default AdminDocs;
