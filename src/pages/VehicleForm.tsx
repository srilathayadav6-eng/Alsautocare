import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Brand, Model } from '../types/database';
import { ArrowLeft, Car, Save, User, Phone, Hash, CalendarDays } from 'lucide-react';

export default function VehicleForm() {
  const navigate = useNavigate();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);
  const [useCustomModel, setUseCustomModel] = useState(false);
  const [useCustomBrand, setUseCustomBrand] = useState(false);
  const { id } = useParams();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState({
    brand_id: '',
    custom_brand: '',
    model_id: '',
    custom_model: '',
    customer_name: '',
    phone: '',
    car_number: '',
    car_year: ''
  });

  useEffect(() => {
    supabase.from('brands').select('*').order('name').then(({ data }) => setBrands(data || []));
    supabase.from('models').select('*').order('name').then(({ data }) => setModels(data || []));
    
    if (id) {
      supabase.from('vehicles').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
          setFormData({
            brand_id: data.brand_id || '',
            custom_brand: data.custom_brand || '',
            model_id: data.model_id || '',
            custom_model: data.custom_model || '',
            customer_name: data.customer_name,
            phone: data.phone,
            car_number: data.car_number,
            car_year: data.car_year?.toString() || ''
          });
          if (!data.brand_id && data.custom_brand) setUseCustomBrand(true);
          if (!data.model_id && data.custom_model) setUseCustomModel(true);
        }
      });
    }
  }, [id]);

  const filteredModels = models.filter(m => m.brand_id === formData.brand_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    let finalBrandId = formData.brand_id || null;
    let finalModelId = formData.model_id || null;
    let finalCustomBrand = formData.custom_brand.trim() || null;
    let finalCustomModel = formData.custom_model.trim() || null;

    // Auto-save Manual Brand
    if (useCustomBrand && finalCustomBrand) {
      // Check if already exists
      const existingBrand = brands.find(b => b.name.toLowerCase() === finalCustomBrand!.toLowerCase());
      if (existingBrand) {
        finalBrandId = existingBrand.id;
        finalCustomBrand = null;
      } else {
        const { data: newBrand, error: brandError } = await supabase
          .from('brands')
          .insert([{ name: finalCustomBrand, type: 'mass' }])
          .select()
          .single();
        if (!brandError && newBrand) {
          finalBrandId = newBrand.id;
          finalCustomBrand = null;
        }
      }
    }

    // Auto-save Manual Model
    if ((useCustomBrand || useCustomModel) && finalCustomModel && finalBrandId) {
      const existingModel = models.find(m => m.name.toLowerCase() === finalCustomModel!.toLowerCase() && m.brand_id === finalBrandId);
      if (existingModel) {
        finalModelId = existingModel.id;
        finalCustomModel = null;
      } else {
        const { data: newModel, error: modelError } = await supabase
          .from('models')
          .insert([{ name: finalCustomModel, brand_id: finalBrandId }])
          .select()
          .single();
        if (!modelError && newModel) {
          finalModelId = newModel.id;
          finalCustomModel = null;
        }
      }
    }

    const toSubmit: any = {
      customer_name: formData.customer_name,
      phone: formData.phone,
      car_number: formData.car_number.toUpperCase().trim(),
      car_year: formData.car_year ? Number(formData.car_year) : null,
      brand_id: finalBrandId,
      model_id: finalModelId,
      custom_brand: finalCustomBrand,
      custom_model: finalCustomModel
    };

    let result;
    if (isEdit) {
      result = await supabase.from('vehicles').update(toSubmit).eq('id', id);
    } else {
      result = await supabase.from('vehicles').insert([toSubmit]).select();
    }

    setLoading(false);

    if (result.error) {
      alert(`Error saving: ${result.error.message}`);
    } else {
      const vehicleId = isEdit ? id : result.data?.[0]?.id;
      if (vehicleId) navigate(`/vehicle/${vehicleId}`);
    }
  };

  const set = (key: string, val: string) => setFormData(prev => ({ ...prev, [key]: val }));

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost !p-2.5 !rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold">{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</h1>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {isEdit ? 'Update vehicle details' : 'Register a customer\'s car'}
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Customer Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-[var(--color-primary)]" />
              <span className="text-sm font-bold text-[var(--color-foreground)]">Customer Info</span>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">Customer Name</label>
                <input required type="text" placeholder="e.g. Rahul Sharma"
                  value={formData.customer_name} onChange={(e) => set('customer_name', e.target.value)}
                  className="input-field" />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
                  <input required type="tel" placeholder="e.g. 9876543210"
                    value={formData.phone} onChange={(e) => set('phone', e.target.value)}
                    className="input-field !pl-10" />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-[var(--color-border)]" />

          {/* Car Details */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Car className="w-4 h-4 text-[var(--color-primary)]" />
              <span className="text-sm font-bold text-[var(--color-foreground)]">Car Details</span>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Car Number</label>
                  <div className="relative">
                    <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
                    <input required type="text" placeholder="MH02AB1234"
                      value={formData.car_number} onChange={(e) => set('car_number', e.target.value)}
                      className="input-field !pl-10 uppercase" />
                  </div>
                </div>
                <div>
                  <label className="label">Year</label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
                    <input type="number" placeholder="e.g. 2022" min="1990" max="2030"
                      value={formData.car_year} onChange={(e) => set('car_year', e.target.value)}
                      className="input-field !pl-10" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label !mb-0">Brand</label>
                  <button type="button"
                    onClick={() => { 
                      setUseCustomBrand(!useCustomBrand); 
                      set('brand_id', ''); 
                      set('custom_brand', '');
                      setUseCustomModel(!useCustomBrand ? true : false);
                    }}
                    className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
                    {useCustomBrand ? '← Back to list' : 'Not in list? Type manually'}
                  </button>
                </div>
                {useCustomBrand ? (
                  <input required type="text" placeholder="Type brand name manually"
                    value={formData.custom_brand} onChange={(e) => set('custom_brand', e.target.value)}
                    className="input-field" />
                ) : (
                  <select required value={formData.brand_id}
                    onChange={(e) => { set('brand_id', e.target.value); set('model_id', ''); setUseCustomModel(false); }}
                    className="select-field">
                    <option value="">Select Brand</option>
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                )}
              </div>

              {/* Model — dropdown or custom */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label !mb-0">Model</label>
                  {!useCustomBrand && (
                    <button type="button"
                      onClick={() => { setUseCustomModel(!useCustomModel); set('model_id', ''); set('custom_model', ''); }}
                      className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
                      {useCustomModel ? '← Back to list' : 'Not in list? Type manually'}
                    </button>
                  )}
                </div>
                {useCustomBrand || useCustomModel ? (
                  <input required type="text" placeholder="Type model name manually"
                    value={formData.custom_model} onChange={(e) => set('custom_model', e.target.value)}
                    className="input-field" />
                ) : (
                  <select required={!useCustomModel}
                    disabled={!formData.brand_id} value={formData.model_id}
                    onChange={(e) => set('model_id', e.target.value)}
                    className="select-field">
                    <option value="">Select Model</option>
                    {filteredModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                )}
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5 text-base">
            <Save className="w-5 h-5" />
            {loading ? 'Saving...' : (isEdit ? 'Update Vehicle' : 'Save Vehicle')}
          </button>
        </form>
      </div>
    </div>
  );
}
