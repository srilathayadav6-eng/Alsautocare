-- 08_extra_features.sql
-- 1. Add tags column to services table
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- 2. Ensure custom_brand and custom_model columns exist (from previous migrations just in case)
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS custom_brand TEXT;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS custom_model TEXT;

-- 3. Also add brand_type to brands if missing (to support newly added brands)
ALTER TABLE public.brands ALTER COLUMN type DROP NOT NULL;
ALTER TABLE public.brands DROP CONSTRAINT IF EXISTS brands_type_check;
ALTER TABLE public.brands ADD CONSTRAINT brands_type_check CHECK (type IN ('mass', 'premium', 'ev') OR type IS NULL);
