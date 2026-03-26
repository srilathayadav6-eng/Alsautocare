import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Vehicle, Service } from '../types/database';
import { ArrowLeft, History, Wrench, Calendar, Droplets, Phone, Plus, Upload, Image, X } from 'lucide-react';
import { format } from 'date-fns';

const SERVICE_TYPES = [
  { value: 'oil', label: '🛢️ Periodic Maintenance', color: 'bg-blue-100 text-blue-800' },
  { value: 'mechanical', label: '🔧 Mechanical', color: 'bg-orange-100 text-orange-800' },
  { value: 'ac', label: '❄️ AC Service', color: 'bg-cyan-100 text-cyan-800' },
  { value: 'electrical', label: '⚡ Electrical', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'general', label: '🔩 General', color: 'bg-gray-100 text-gray-800' },
  { value: 'inspection', label: '🔍 Inspection', color: 'bg-purple-100 text-purple-800' },
];

export default function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [viewingBill, setViewingBill] = useState<string | null>(null);

  // Service Form State
  const [submittingService, setSubmittingService] = useState(false);
  const [billFile, setBillFile] = useState<File | null>(null);
  const [billPreview, setBillPreview] = useState<string | null>(null);
  const [uploadingBill, setUploadingBill] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    service_type: 'oil',
    service_date: new Date().toISOString().split('T')[0],
    present_km: '',
    next_service_km: '',
    daily_km: '',
    notes: '',
    bill_url: ''
  });

  useEffect(() => {
    if (id) fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    const { data: vData } = await supabase
      .from('vehicles')
      .select('*, brands(name), models(name)')
      .eq('id', id)
      .single();
    if (vData) setVehicle(vData);

    const { data: sData } = await supabase
      .from('services')
      .select('*')
      .eq('vehicle_id', id)
      .order('service_date', { ascending: false });
    if (sData) setServices(sData);
    setLoading(false);
  };

  // Handle bill file selection from gallery
  const handleBillSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBillFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setBillPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeBillPreview = () => {
    setBillFile(null);
    setBillPreview(null);
  };

  // Upload bill to Supabase Storage
  const uploadBill = async (): Promise<string | null> => {
    if (!billFile) return null;
    setUploadingBill(true);
    const ext = billFile.name.split('.').pop();
    const fileName = `${id}/${Date.now()}.${ext}`;
    const { data, error } = await supabase.storage
      .from('bills')
      .upload(fileName, billFile, { contentType: billFile.type });
    setUploadingBill(false);
    if (error) {
      alert(`Bill upload failed: ${error.message}`);
      return null;
    }
    const { data: urlData } = supabase.storage.from('bills').getPublicUrl(data.path);
    return urlData.publicUrl;
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingService(true);

    // Upload bill image first if selected
    let billUrl = serviceForm.bill_url || null;
    if (billFile) {
      const uploadedUrl = await uploadBill();
      if (uploadedUrl) billUrl = uploadedUrl;
    }

    const payload: any = {
      vehicle_id: id,
      service_type: serviceForm.service_type,
      service_date: serviceForm.service_date,
      notes: serviceForm.notes || null,
      bill_url: billUrl
    };

    if (serviceForm.service_type === 'oil') {
      payload.present_km = Number(serviceForm.present_km);
      payload.next_service_km = Number(serviceForm.next_service_km);
      payload.daily_km = Number(serviceForm.daily_km);
    }

    const { error } = await supabase.from('services').insert([payload]);
    setSubmittingService(false);

    if (error) {
      alert(`Error saving service: ${error.message}`);
    } else {
      setServiceForm({
        service_type: 'oil',
        service_date: new Date().toISOString().split('T')[0],
        present_km: '', next_service_km: '', daily_km: '',
        notes: '', bill_url: ''
      });
      setBillFile(null);
      setBillPreview(null);
      setShowForm(false);
      fetchDetails();
    }
  };

  const sf = (key: string, val: string) => setServiceForm(prev => ({ ...prev, [key]: val }));

  const getServiceBadge = (type: string) => {
    const t = SERVICE_TYPES.find(s => s.value === type);
    return t || { label: type, color: 'bg-gray-100 text-gray-800' };
  };

  const getModelName = () => {
    if (vehicle?.models?.name) return vehicle.models.name;
    if (vehicle?.custom_model) return vehicle.custom_model;
    return 'Unknown';
  };

  if (loading) return <div className="flex justify-center py-16"><div className="spinner" /></div>;

  if (!vehicle) return (
    <div className="text-center py-16 text-[var(--color-muted-foreground)]">
      Vehicle not found. <Link to="/" className="text-[var(--color-primary)] underline">Go back</Link>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost !p-2.5 !rounded-full mt-0.5">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-extrabold uppercase tracking-wide text-[var(--color-primary)]">
            {vehicle.car_number}
          </h1>
          <p className="text-sm font-medium text-[var(--color-foreground)] mt-0.5">
            {vehicle.brands?.name} {getModelName()}
            {vehicle.car_year ? ` (${vehicle.car_year})` : ''}
          </p>
        </div>
      </div>

      {/* Vehicle Info Card */}
      <div className="card p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-[var(--color-muted-foreground)] font-medium uppercase tracking-wide">Customer</p>
            <p className="text-sm font-bold mt-0.5">{vehicle.customer_name}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-muted-foreground)] font-medium uppercase tracking-wide">Phone</p>
            <a href={`tel:${vehicle.phone}`} className="text-sm font-bold text-[var(--color-primary)] mt-0.5 inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> {vehicle.phone}
            </a>
          </div>
          <div>
            <p className="text-xs text-[var(--color-muted-foreground)] font-medium uppercase tracking-wide">Brand & Model</p>
            <p className="text-sm font-bold mt-0.5">{vehicle.brands?.name} {getModelName()}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-muted-foreground)] font-medium uppercase tracking-wide">
              {vehicle.car_year ? 'Year' : 'Total Services'}
            </p>
            <p className="text-sm font-bold mt-0.5">
              {vehicle.car_year || services.length}
            </p>
          </div>
        </div>
      </div>

      {/* Add Service Toggle */}
      {!showForm && (
        <button onClick={() => setShowForm(true)} className="btn-primary w-full !py-3.5 text-base">
          <Plus className="w-5 h-5" /> Record New Service
        </button>
      )}

      {/* Add Service Form */}
      {showForm && (
        <div className="card overflow-hidden">
          <div className="bg-[var(--color-primary)] px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Wrench className="w-4 h-4" />
              <span className="font-bold text-sm">Record New Service</span>
            </div>
            <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white text-xs font-medium">Cancel</button>
          </div>

          <form onSubmit={handleAddService} className="p-5 space-y-4">
            {/* Service Type Selector */}
            <div>
              <label className="label">Service Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SERVICE_TYPES.map(st => (
                  <button key={st.value} type="button" onClick={() => sf('service_type', st.value)}
                    className={`text-left px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all
                      ${serviceForm.service_type === st.value
                        ? 'border-[var(--color-primary)] bg-blue-50 ring-2 ring-blue-100 shadow-sm'
                        : 'border-[var(--color-border)] hover:border-gray-300'}`}>
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Service Date */}
            <div>
              <label className="label">Service Date</label>
              <input type="date" required value={serviceForm.service_date}
                onChange={(e) => sf('service_date', e.target.value)} className="input-field" />
            </div>

            {/* Oil-Only KM Fields */}
            {serviceForm.service_type === 'oil' && (
              <div className="oil-params-box space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <Droplets className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-blue-800 uppercase tracking-wide">Maintenance Reminder Parameters</span>
                </div>
                <div>
                  <label className="label !text-blue-700">Present KM</label>
                  <input type="number" required placeholder="e.g. 45000"
                    value={serviceForm.present_km} onChange={(e) => sf('present_km', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="label !text-blue-700">Next Service KM</label>
                  <input type="number" required placeholder="e.g. 55000"
                    value={serviceForm.next_service_km} onChange={(e) => sf('next_service_km', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="label !text-blue-700">Daily Usage KM</label>
                  <input type="number" required placeholder="e.g. 30"
                    value={serviceForm.daily_km} onChange={(e) => sf('daily_km', e.target.value)}
                    className="input-field" />
                </div>
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="label">Notes / Description</label>
              <textarea rows={3} value={serviceForm.notes}
                onChange={(e) => sf('notes', e.target.value)}
                className="input-field resize-none" placeholder="Details of work done..." />
            </div>

            {/* Bill Image Upload */}
            <div>
              <label className="label">Upload Bill / Invoice</label>
              {billPreview ? (
                <div className="relative rounded-xl overflow-hidden border-2 border-[var(--color-border)]">
                  <img src={billPreview} alt="Bill preview" className="w-full max-h-48 object-cover" />
                  <button type="button" onClick={removeBillPreview}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600">
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1.5 px-3 text-center">
                    {billFile?.name}
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)] hover:bg-blue-50/50 transition-all">
                  <Upload className="w-8 h-8 text-[var(--color-muted-foreground)]" />
                  <span className="text-sm font-medium text-[var(--color-muted-foreground)]">
                    Tap to select from gallery
                  </span>
                  <span className="text-xs text-[var(--color-muted-foreground)]">JPG, PNG, PDF</span>
                  <input type="file" accept="image/*,.pdf" onChange={handleBillSelect} className="hidden" />
                </label>
              )}
            </div>

            {/* Submit */}
            <button type="submit" disabled={submittingService || uploadingBill}
              className="btn-primary w-full !py-3.5 text-base">
              {uploadingBill ? 'Uploading bill...' : submittingService ? 'Saving...' : '💾 Save Service Record'}
            </button>
          </form>
        </div>
      )}

      {/* Service History */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <History className="w-5 h-5 text-[var(--color-muted-foreground)]" />
          <h2 className="text-base font-bold">Service History ({services.length})</h2>
        </div>

        {services.length === 0 ? (
          <div className="card p-8 text-center text-[var(--color-muted-foreground)] text-sm">
            No service records yet. Tap "Record New Service" to add one.
          </div>
        ) : (
          <div className="space-y-3">
            {services.map((service) => {
              const badge = getServiceBadge(service.service_type);
              const isOverdue = service.reminder_date && new Date(service.reminder_date) <= new Date();
              return (
                <div key={service.id} className="card overflow-hidden hover:shadow-md transition-shadow">
                  {/* Card Header */}
                  <div className="flex items-center justify-between px-4 py-3 bg-[var(--color-muted)]">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-muted-foreground)] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(service.service_date), 'dd MMM yyyy')}
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Notes */}
                    {service.notes && (
                      <div>
                        <p className="text-xs font-medium text-[var(--color-muted-foreground)] uppercase tracking-wide mb-1">Notes</p>
                        <p className="text-sm text-[var(--color-foreground)] leading-relaxed">{service.notes}</p>
                      </div>
                    )}

                    {/* Oil KM Details — always show for oil */}
                    {service.service_type === 'oil' && (
                      <div className="oil-params-box grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-blue-500 font-medium">Present KM</p>
                          <p className="font-bold text-blue-900 text-sm">
                            {service.present_km ? Number(service.present_km).toLocaleString() : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-blue-500 font-medium">Next Service KM</p>
                          <p className="font-bold text-blue-900 text-sm">
                            {service.next_service_km ? Number(service.next_service_km).toLocaleString() : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-blue-500 font-medium">Daily Average</p>
                          <p className="font-bold text-blue-900 text-sm">
                            {service.daily_km ? `${service.daily_km} km/day` : '—'}
                          </p>
                        </div>
                        <div>
                          <p className={`font-bold text-xs ${isOverdue ? 'text-red-600' : 'text-blue-600'}`}>
                            {isOverdue ? '🔴 OVERDUE!' : '🔔 Reminder Date'}
                          </p>
                          <p className={`font-extrabold text-sm ${isOverdue ? 'text-red-700' : 'text-blue-900'}`}>
                            {service.reminder_date
                              ? format(new Date(service.reminder_date), 'dd MMM yyyy')
                              : 'Calculating...'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Service Summary Row (for non-oil) */}
                    {service.service_type !== 'oil' && (
                      <div className="flex items-center gap-3 text-xs text-[var(--color-muted-foreground)]">
                        <span>📋 Type: <strong className="text-[var(--color-foreground)]">{badge.label}</strong></span>
                        <span>📅 Date: <strong className="text-[var(--color-foreground)]">{format(new Date(service.service_date), 'dd MMM yyyy')}</strong></span>
                      </div>
                    )}

                    {/* Bill Image Thumbnail + View */}
                    {service.bill_url && (
                      <div className="pt-3 border-t border-[var(--color-border)]">
                        <button onClick={() => setViewingBill(service.bill_url!)}
                          className="flex items-center gap-3 w-full text-left group">
                          <div className="w-14 h-14 rounded-lg overflow-hidden border-2 border-[var(--color-border)] flex-shrink-0 group-hover:border-[var(--color-primary)] transition-colors">
                            <img src={service.bill_url} alt="Bill" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[var(--color-primary)] group-hover:underline flex items-center gap-1">
                              <Image className="w-3.5 h-3.5" /> View Bill / Invoice
                            </p>
                            <p className="text-xs text-[var(--color-muted-foreground)]">Tap to view full size</p>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bill Lightbox Viewer */}
      {viewingBill && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setViewingBill(null)}>
          <div className="relative max-w-lg w-full max-h-[85vh]" onClick={e => e.stopPropagation()}>
            <button onClick={() => setViewingBill(null)}
              className="absolute -top-3 -right-3 p-2 bg-white rounded-full shadow-xl z-10">
              <X className="w-5 h-5 text-gray-800" />
            </button>
            <img src={viewingBill} alt="Bill" className="w-full h-auto max-h-[80vh] object-contain rounded-xl shadow-2xl" />
            <div className="text-center mt-3">
              <a href={viewingBill} target="_blank" rel="noopener noreferrer"
                className="text-white text-sm font-medium underline">
                Open full size ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
