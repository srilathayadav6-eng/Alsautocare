export type Brand = {
  id: string;
  name: string;
  type: 'mass' | 'premium' | 'ev';
  created_at: string;
};

export type Model = {
  id: string;
  brand_id: string;
  name: string;
  created_at: string;
};

export type Vehicle = {
  id: string;
  brand_id: string | null;
  model_id: string | null;
  customer_name: string;
  phone: string;
  car_number: string;
  car_year?: number;
  custom_brand?: string;
  custom_model?: string;
  created_at: string;
  brands?: { name: string };
  models?: { name: string };
  services?: Service[];
};

export type Service = {
  id: string;
  vehicle_id: string;
  service_type: string;
  service_date: string;
  present_km?: number;
  next_service_km?: number;
  daily_km?: number;
  reminder_date?: string;
  notes?: string;
  bill_url?: string;
  tags?: string[];
  created_at: string;
};
