-- 05_storage_and_year.sql
-- 1. Create storage bucket for bill images
INSERT INTO storage.buckets (id, name, public)
VALUES ('bills', 'bills', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Allow authenticated users to upload to bills bucket
CREATE POLICY "Allow authenticated uploads to bills"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'bills');

-- 3. Allow public read access to bills (so images display)
CREATE POLICY "Allow public read on bills"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'bills');

-- 4. Allow authenticated users to delete their bills
CREATE POLICY "Allow authenticated delete on bills"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'bills');

-- 5. Add year column to vehicles table
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS car_year INTEGER;

-- 6. Add custom_model column for manual model entry
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS custom_model TEXT;
