
CREATE TABLE public.dhis2_facility_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  facility_name TEXT NOT NULL,
  facility_code TEXT,
  facility_type TEXT DEFAULT 'health_center',
  county TEXT,
  sub_county TEXT,
  ward TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  disease TEXT NOT NULL,
  period TEXT NOT NULL,
  case_count INTEGER DEFAULT 0,
  death_count INTEGER DEFAULT 0,
  confirmed_count INTEGER DEFAULT 0,
  suspected_count INTEGER DEFAULT 0,
  data_element_id TEXT,
  org_unit_id TEXT,
  dhis2_instance TEXT DEFAULT 'kenya',
  last_synced TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.dhis2_facility_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access dhis2"
  ON public.dhis2_facility_data FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view dhis2 data"
  ON public.dhis2_facility_data FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX idx_dhis2_disease ON public.dhis2_facility_data(disease);
CREATE INDEX idx_dhis2_county ON public.dhis2_facility_data(county);
CREATE INDEX idx_dhis2_period ON public.dhis2_facility_data(period);
