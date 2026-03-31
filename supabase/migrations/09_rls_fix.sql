-- 09_rls_fix.sql
-- Allow authenticated users to insert/update/delete brands and models to support auto-save manual entries

-- Brands Policies
CREATE POLICY "Allow authenticated insert on brands"
  ON public.brands FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update on brands"
  ON public.brands FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on brands"
  ON public.brands FOR DELETE
  TO authenticated
  USING (true);

-- Models Policies
CREATE POLICY "Allow authenticated insert on models"
  ON public.models FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update on models"
  ON public.models FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on models"
  ON public.models FOR DELETE
  TO authenticated
  USING (true);
