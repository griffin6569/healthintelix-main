
-- Weather data table for disease correlation
CREATE TABLE public.weather_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  location TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Kenya',
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  date DATE NOT NULL,
  temperature_avg NUMERIC,
  temperature_max NUMERIC,
  temperature_min NUMERIC,
  rainfall_mm NUMERIC DEFAULT 0,
  humidity_avg NUMERIC,
  wind_speed_avg NUMERIC,
  disease_risk_score INTEGER DEFAULT 0,
  risk_diseases TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Social media health signals
CREATE TABLE public.social_media_signals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  platform TEXT NOT NULL DEFAULT 'twitter',
  content_snippet TEXT,
  detected_disease TEXT,
  detected_location TEXT,
  severity_score INTEGER DEFAULT 0,
  confidence NUMERIC DEFAULT 0,
  language TEXT DEFAULT 'en',
  keywords_matched TEXT[] DEFAULT '{}',
  source_url TEXT,
  signal_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_verified BOOLEAN DEFAULT false,
  verified_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Supply chain items
CREATE TABLE public.supply_chain_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'medicine',
  facility_name TEXT NOT NULL,
  facility_type TEXT DEFAULT 'hospital',
  location TEXT,
  county TEXT,
  country TEXT DEFAULT 'Kenya',
  latitude NUMERIC,
  longitude NUMERIC,
  current_stock INTEGER DEFAULT 0,
  minimum_stock INTEGER DEFAULT 0,
  maximum_stock INTEGER DEFAULT 0,
  unit TEXT DEFAULT 'units',
  status TEXT DEFAULT 'adequate',
  last_restocked TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  cold_chain_required BOOLEAN DEFAULT false,
  cold_chain_status TEXT DEFAULT 'N/A',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Cross-border alerts
CREATE TABLE public.cross_border_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  disease TEXT,
  origin_country TEXT NOT NULL,
  affected_countries TEXT[] DEFAULT '{}',
  severity TEXT DEFAULT 'medium',
  case_count INTEGER DEFAULT 0,
  fatality_count INTEGER DEFAULT 0,
  latitude NUMERIC,
  longitude NUMERIC,
  source TEXT,
  is_active BOOLEAN DEFAULT true,
  reported_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS policies
ALTER TABLE public.weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_media_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supply_chain_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cross_border_alerts ENABLE ROW LEVEL SECURITY;

-- Weather: admins full, authenticated read
CREATE POLICY "Admins full access weather" ON public.weather_data FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can view weather" ON public.weather_data FOR SELECT TO authenticated USING (true);

-- Social signals: admins full, authenticated read
CREATE POLICY "Admins full access signals social" ON public.social_media_signals FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can view social signals" ON public.social_media_signals FOR SELECT TO authenticated USING (true);

-- Supply chain: admins full, authenticated read
CREATE POLICY "Admins full access supply chain" ON public.supply_chain_items FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can view supply chain" ON public.supply_chain_items FOR SELECT TO authenticated USING (true);

-- Cross-border: admins full, authenticated read active
CREATE POLICY "Admins full access cross border" ON public.cross_border_alerts FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can view active cross border" ON public.cross_border_alerts FOR SELECT TO authenticated USING (is_active = true);

-- Enable realtime for cross-border alerts
ALTER PUBLICATION supabase_realtime ADD TABLE public.cross_border_alerts;
