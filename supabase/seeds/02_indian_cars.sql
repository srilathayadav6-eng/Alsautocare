-- 02_indian_cars_seed.sql
-- Seed script for populating Indian car brands and models

-- 1. Insert Brands
INSERT INTO public.brands (name, type) VALUES
('Maruti Suzuki','mass'),
('Hyundai','mass'),
('Tata','mass'),
('Mahindra','mass'),
('Honda','mass'),
('Toyota','mass'),
('Kia','mass'),
('Renault','mass'),
('Nissan','mass'),
('Volkswagen','mass'),
('Skoda','mass'),
('MG','ev'),
('BYD','ev'),
('Citroen','ev'),
('BMW','premium'),
('Mercedes-Benz','premium'),
('Audi','premium'),
('Jaguar','premium'),
('Land Rover','premium'),
('Volvo','premium'),
('Lexus','premium'),
('Mini','premium'),
('Porsche','premium')
ON CONFLICT (name) DO NOTHING;

-- 2. Insert Models
-- Helper block for easy insertion
DO $$
DECLARE
  v_brand_id UUID;
  model_name TEXT;
  maruti_models TEXT[] := ARRAY['Alto','Alto K10','S-Presso','Celerio','WagonR','Swift','Dzire','Baleno','Ignis','Ciaz','Brezza','Ertiga','XL6','Fronx','Grand Vitara','Jimny','Invicto'];
  hyundai_models TEXT[] := ARRAY['Santro','Grand i10','i10 Nios','i20','Aura','Verna','Venue','Creta','Alcazar','Tucson','Exter'];
  tata_models TEXT[] := ARRAY['Nano','Tiago','Tigor','Altroz','Punch','Nexon','Harrier','Safari'];
  mahindra_models TEXT[] := ARRAY['KUV100','XUV300','Bolero','Bolero Neo','Scorpio','Scorpio N','Thar','XUV400','XUV700','Marazzo'];
  honda_models TEXT[] := ARRAY['Brio','Amaze','Jazz','City','WR-V','Elevate'];
  toyota_models TEXT[] := ARRAY['Glanza','Urban Cruiser','Hyryder','Innova Crysta','Innova Hycross','Fortuner','Camry','Vellfire'];
  kia_models TEXT[] := ARRAY['Sonet','Seltos','Carens','EV6'];
  renault_models TEXT[] := ARRAY['Kwid','Triber','Kiger','Duster'];
  nissan_models TEXT[] := ARRAY['Magnite','Kicks'];
  vw_models TEXT[] := ARRAY['Polo','Vento','Virtus','Taigun','Tiguan'];
  skoda_models TEXT[] := ARRAY['Rapid','Slavia','Kushaq','Kodiaq','Octavia','Superb'];
  mg_models TEXT[] := ARRAY['Comet EV','ZS EV','Hector','Astor','Gloster'];
  byd_models TEXT[] := ARRAY['Atto 3','e6','Seal'];
  citroen_models TEXT[] := ARRAY['C3','eC3','C5 Aircross'];
  
  -- Premium models
  bmw_models TEXT[] := ARRAY['BMW 3 Series','BMW 5 Series','BMW X1','BMW X5'];
  mercedes_models TEXT[] := ARRAY['Mercedes C-Class','Mercedes E-Class','Mercedes GLA','Mercedes GLE'];
  audi_models TEXT[] := ARRAY['Audi A4','Audi A6','Audi Q3','Audi Q5'];
  jaguar_models TEXT[] := ARRAY['Jaguar XF','Jaguar F-Pace'];
  landrover_models TEXT[] := ARRAY['Range Rover Evoque','Range Rover Sport'];
  volvo_models TEXT[] := ARRAY['Volvo XC40','Volvo XC60'];
  lexus_models TEXT[] := ARRAY['Lexus ES','Lexus NX'];
  mini_models TEXT[] := ARRAY['Mini Cooper'];
  porsche_models TEXT[] := ARRAY['Porsche Cayenne','Porsche Macan'];

BEGIN

  -- Maruti Suzuki
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Maruti Suzuki';
  FOREACH model_name IN ARRAY maruti_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;
  
  -- Hyundai
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Hyundai';
  FOREACH model_name IN ARRAY hyundai_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;
  
  -- Tata
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Tata';
  FOREACH model_name IN ARRAY tata_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Mahindra
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Mahindra';
  FOREACH model_name IN ARRAY mahindra_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Honda
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Honda';
  FOREACH model_name IN ARRAY honda_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Toyota
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Toyota';
  FOREACH model_name IN ARRAY toyota_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Kia
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Kia';
  FOREACH model_name IN ARRAY kia_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Renault
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Renault';
  FOREACH model_name IN ARRAY renault_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Nissan
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Nissan';
  FOREACH model_name IN ARRAY nissan_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Volkswagen
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Volkswagen';
  FOREACH model_name IN ARRAY vw_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Skoda
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Skoda';
  FOREACH model_name IN ARRAY skoda_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- MG
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'MG';
  FOREACH model_name IN ARRAY mg_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- BYD
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'BYD';
  FOREACH model_name IN ARRAY byd_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Citroen
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Citroen';
  FOREACH model_name IN ARRAY citroen_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Premium
  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'BMW';
  FOREACH model_name IN ARRAY bmw_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Mercedes-Benz';
  FOREACH model_name IN ARRAY mercedes_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Audi';
  FOREACH model_name IN ARRAY audi_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Jaguar';
  FOREACH model_name IN ARRAY jaguar_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Land Rover';
  FOREACH model_name IN ARRAY landrover_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Volvo';
  FOREACH model_name IN ARRAY volvo_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Lexus';
  FOREACH model_name IN ARRAY lexus_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Mini';
  FOREACH model_name IN ARRAY mini_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

  SELECT id INTO v_brand_id FROM public.brands WHERE name = 'Porsche';
  FOREACH model_name IN ARRAY porsche_models LOOP
    INSERT INTO public.models (brand_id, name) VALUES (v_brand_id, model_name) ON CONFLICT DO NOTHING;
  END LOOP;

END $$;
