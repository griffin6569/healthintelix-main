
-- Infrastructure assets table
CREATE TABLE public.infrastructure_assets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'road',
  status TEXT NOT NULL DEFAULT 'operational',
  health_score INTEGER DEFAULT 50,
  latitude NUMERIC,
  longitude NUMERIC,
  last_inspection TIMESTAMPTZ,
  source_system TEXT DEFAULT 'manual',
  external_id TEXT,
  source_last_updated TIMESTAMPTZ,
  data_confidence INTEGER DEFAULT 50,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(source_system, external_id)
);

ALTER TABLE public.infrastructure_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access infrastructure" ON public.infrastructure_assets FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can view infrastructure" ON public.infrastructure_assets FOR SELECT TO authenticated USING (true);

-- External data sources table
CREATE TABLE public.external_data_sources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'api',
  endpoint_url TEXT,
  auth_type TEXT NOT NULL DEFAULT 'none',
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_synced TIMESTAMPTZ,
  records_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.external_data_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access external sources" ON public.external_data_sources FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- External sync logs table
CREATE TABLE public.external_sync_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source_id UUID REFERENCES public.external_data_sources(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'success',
  records_processed INTEGER DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.external_sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access sync logs" ON public.external_sync_logs FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
