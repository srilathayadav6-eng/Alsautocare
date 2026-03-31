-- 01_schema.sql
-- Create initial tables for Garage Management System

-- Flush existing data
DROP TABLE IF EXISTS public.services CASCADE;
DROP TABLE IF EXISTS public.vehicles CASCADE;
DROP TABLE IF EXISTS public.models CASCADE;
DROP TABLE IF EXISTS public.brands CASCADE;

-- 1. Brands Table
CREATE TABLE IF NOT EXISTS public.brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('mass', 'premium', 'ev')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Models Table
CREATE TABLE IF NOT EXISTS public.models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (brand_id, name)
);

-- 3. Vehicles Table
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES public.brands(id),
  model_id UUID NOT NULL REFERENCES public.models(id),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  car_number TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Services Table
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL, -- 'oil', 'general', 'repair', etc.
  service_date DATE NOT NULL,
  present_km NUMERIC,
  next_service_km NUMERIC,
  daily_km NUMERIC,
  reminder_date DATE,
  notes TEXT,
  bill_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_vehicles_car_number ON public.vehicles(car_number);
CREATE INDEX IF NOT EXISTS idx_services_vehicle_id ON public.services(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_services_reminder_date ON public.services(reminder_date);

-- Trigger for calculating reminder_date for 'oil' service
CREATE OR REPLACE FUNCTION calculate_reminder_date()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.service_type = 'oil' AND NEW.present_km IS NOT NULL AND NEW.next_service_km IS NOT NULL AND NEW.daily_km IS NOT NULL AND NEW.daily_km > 0 THEN
    -- Calculate expected days
    DECLARE
      days_to_service NUMERIC := (NEW.next_service_km - NEW.present_km) / NEW.daily_km;
      expected_date DATE := NEW.service_date + CAST(days_to_service || ' days' AS INTERVAL);
      max_date DATE := NEW.service_date + INTERVAL '10 months';
    BEGIN
      -- Set reminder_date to the minimum of expected_date and max_date
      IF expected_date < max_date THEN
        NEW.reminder_date := expected_date;
      ELSE
        NEW.reminder_date := max_date;
      END IF;
    END;
  ELSE
    NEW.reminder_date := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_calculate_reminder
BEFORE INSERT OR UPDATE ON public.services
FOR EACH ROW
EXECUTE FUNCTION calculate_reminder_date();
