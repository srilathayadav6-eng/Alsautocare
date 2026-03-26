-- 04_rls_policies.sql
-- Enable Row Level Security and add policies for authenticated users

-- Enable RLS on all tables
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Brands: anyone authenticated can read
CREATE POLICY "Allow authenticated read on brands"
  ON public.brands FOR SELECT
  TO authenticated
  USING (true);

-- Models: anyone authenticated can read
CREATE POLICY "Allow authenticated read on models"
  ON public.models FOR SELECT
  TO authenticated
  USING (true);

-- Vehicles: full CRUD for authenticated users
CREATE POLICY "Allow authenticated read on vehicles"
  ON public.vehicles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated insert on vehicles"
  ON public.vehicles FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update on vehicles"
  ON public.vehicles FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on vehicles"
  ON public.vehicles FOR DELETE
  TO authenticated
  USING (true);

-- Services: full CRUD for authenticated users
CREATE POLICY "Allow authenticated read on services"
  ON public.services FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated insert on services"
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update on services"
  ON public.services FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on services"
  ON public.services FOR DELETE
  TO authenticated
  USING (true);
