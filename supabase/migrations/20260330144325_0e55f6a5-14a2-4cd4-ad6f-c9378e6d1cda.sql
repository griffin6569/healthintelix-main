
-- Intelligence Sources (approved data sources)
CREATE TABLE public.intelligence_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  url text NOT NULL,
  source_type text NOT NULL DEFAULT 'web_news',
  trust_level text NOT NULL DEFAULT 'medium',
  is_active boolean NOT NULL DEFAULT true,
  fetch_frequency_hours int NOT NULL DEFAULT 24,
  last_fetched_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Ingested Articles (raw fetched content)
CREATE TABLE public.ingested_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES public.intelligence_sources(id) ON DELETE SET NULL,
  title text,
  url text,
  publish_date timestamptz,
  location_mentioned text,
  disease_mentioned text,
  summary_text text,
  raw_content text,
  credibility_level text DEFAULT 'medium',
  processing_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Incident Clusters (grouped related events)
CREATE TABLE public.incident_clusters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  disease text,
  location text,
  earliest_date timestamptz,
  latest_date timestamptz,
  signal_count int DEFAULT 0,
  severity_level text DEFAULT 'low',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Extracted Signals (AI-extracted structured data)
CREATE TABLE public.extracted_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES public.ingested_articles(id) ON DELETE CASCADE,
  cluster_id uuid REFERENCES public.incident_clusters(id) ON DELETE SET NULL,
  outbreak_title text,
  disease_or_syndrome text,
  affected_location text,
  event_date timestamptz,
  severity_level text DEFAULT 'low',
  signal_type text,
  affected_population text,
  symptoms_mentioned text[] DEFAULT '{}',
  public_health_action text,
  confidence_score numeric DEFAULT 0,
  is_official_source boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Intelligence Reports (draft + verified reports)
CREATE TABLE public.intelligence_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id uuid REFERENCES public.incident_clusters(id) ON DELETE SET NULL,
  title text NOT NULL,
  affected_location text,
  disease_or_event text,
  timeline text,
  severity_level text NOT NULL DEFAULT 'low',
  sources_used text[] DEFAULT '{}',
  source_count int DEFAULT 0,
  confidence_rating text DEFAULT 'moderate',
  ai_summary text,
  recommended_interpretation text,
  status text NOT NULL DEFAULT 'draft',
  verified_by uuid,
  verified_at timestamptz,
  admin_notes text,
  latitude numeric,
  longitude numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Admin Reviews (audit trail of admin actions)
CREATE TABLE public.admin_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid REFERENCES public.intelligence_reports(id) ON DELETE CASCADE NOT NULL,
  admin_id uuid NOT NULL,
  action text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Report Status History (full audit trail)
CREATE TABLE public.report_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid REFERENCES public.intelligence_reports(id) ON DELETE CASCADE NOT NULL,
  previous_status text,
  new_status text NOT NULL,
  changed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.intelligence_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingested_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intelligence_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_status_history ENABLE ROW LEVEL SECURITY;

-- Admin full access policies
CREATE POLICY "Admins full access sources" ON public.intelligence_sources FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins full access articles" ON public.ingested_articles FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins full access signals" ON public.extracted_signals FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins full access clusters" ON public.incident_clusters FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins full access reports" ON public.intelligence_reports FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins full access reviews" ON public.admin_reviews FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins full access history" ON public.report_status_history FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- Users can only view verified reports
CREATE POLICY "Users view verified reports" ON public.intelligence_reports FOR SELECT TO authenticated USING (status = 'verified');

-- Users can view active sources (read-only)
CREATE POLICY "Users view active sources" ON public.intelligence_sources FOR SELECT TO authenticated USING (is_active = true);

-- Enable realtime for intelligence reports
ALTER PUBLICATION supabase_realtime ADD TABLE public.intelligence_reports;
