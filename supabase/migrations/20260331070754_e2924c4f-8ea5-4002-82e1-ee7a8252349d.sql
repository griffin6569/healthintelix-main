
ALTER TABLE public.intelligence_reports 
ADD COLUMN audience text NOT NULL DEFAULT 'public',
ADD COLUMN public_summary text;

COMMENT ON COLUMN public.intelligence_reports.audience IS 'Target audience: public, ministry, or both';
COMMENT ON COLUMN public.intelligence_reports.public_summary IS 'Simplified summary for general public consumption';
