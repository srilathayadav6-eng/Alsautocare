-- 07_manual_brand.sql
-- Allow manual brand entry by making brand_id/model_id nullable and adding custom_brand

-- 1. Make brand_id and model_id nullable
ALTER TABLE public.vehicles ALTER COLUMN brand_id DROP NOT NULL;
ALTER TABLE public.vehicles ALTER COLUMN model_id DROP NOT NULL;

-- 2. Add custom_brand column
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS custom_brand TEXT;
