-- 10_rls_anon_fix.sql
-- Enable full unrestricted access for anon role (unauthenticated users)
-- This fixes the issue where deleting a service/vehicle or adding a custom brand/model fails silently.

-- BRANDS
CREATE POLICY "Anon Full Access Brands" ON public.brands FOR ALL USING (true) WITH CHECK(true);

-- MODELS
CREATE POLICY "Anon Full Access Models" ON public.models FOR ALL USING (true) WITH CHECK(true);

-- VEHICLES
CREATE POLICY "Anon Full Access Vehicles" ON public.vehicles FOR ALL USING (true) WITH CHECK(true);

-- SERVICES
CREATE POLICY "Anon Full Access Services" ON public.services FOR ALL USING (true) WITH CHECK(true);
