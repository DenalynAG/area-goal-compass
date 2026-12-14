ALTER TABLE public.objectives ADD COLUMN year integer NOT NULL DEFAULT 2026;
CREATE INDEX IF NOT EXISTS objectives_year_idx ON public.objectives(year);