import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Vehicle, Service } from '../types/database';
import { ArrowLeft, History, Wrench, Calendar, Droplets, Phone, Plus, Upload, Image, X, Edit2, Trash2, Download, Check } from 'lucide-react';
import { generateServiceHistoryPDF } from '../lib/pdf';
import { format } from 'date-fns';

const ALL_SERVICE_ITEMS = [
  "Periodic Maintenance", "Mechanical", "AC Service", "Electrical", "General", "Inspection",
  "Service tyre", "Clutch Work", "Suspension", "Full Paint Job", 
  "Paint Job", "Denting", "Alignment", "Tyre Change", 
  "Steering Work", "Brake Work"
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
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [serviceAction, setServiceAction] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState({
    service_date: new Date().toISOString().split('T')[0],
    present_km: '',
    next_service_km: '',
    daily_km: '',
    notes: '',
    bill_url: '',
    tags: [] as string[]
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

    let billUrl = serviceForm.bill_url || null;
    if (billFile) {
      const uploadedUrl = await uploadBill();
      if (uploadedUrl) billUrl = uploadedUrl;
    }

    const isOil = serviceForm.tags.includes('Periodic Maintenance');

    const payload: any = {
      vehicle_id: id,
      service_type: isOil ? 'oil' : 'general',
      service_date: serviceForm.service_date,
      notes: serviceForm.notes || null,
      bill_url: billUrl,
      tags: serviceForm.tags
    };

    if (isOil) {
      payload.present_km = Number(serviceForm.present_km);
      payload.next_service_km = Number(serviceForm.next_service_km);
      payload.daily_km = Number(serviceForm.daily_km);
    } else {
      payload.present_km = null;
      payload.next_service_km = null;
      payload.daily_km = null;
    }

    let error;
    if (editingServiceId) {
      const result = await supabase.from('services').update(payload).eq('id', editingServiceId);
      error = result.error;
    } else {
      const result = await supabase.from('services').insert([payload]);
      error = result.error;
    }
    
    setSubmittingService(false);

    if (error) {
      alert(`Error saving service: ${error.message}`);
    } else {
      resetServiceForm();
      setShowForm(false);
      fetchDetails();
    }
  };

  const resetServiceForm = () => {
    setServiceForm({
      service_date: new Date().toISOString().split('T')[0],
      present_km: '', next_service_km: '', daily_km: '',
      notes: '', bill_url: '', tags: []
    });
    setBillFile(null);
    setBillPreview(null);
    setEditingServiceId(null);
  };

  const handleEditService = (s: Service) => {
    setServiceForm({
      service_date: s.service_date,
      present_km: s.present_km?.toString() || '',
      next_service_km: s.next_service_km?.toString() || '',
      daily_km: s.daily_km?.toString() || '',
      notes: s.notes || '',
      bill_url: s.bill_url || '',
      tags: s.tags || []
    });
    setEditingServiceId(s.id);
    setBillPreview(s.bill_url || null);
    setShowForm(true);
  };

  const handleDeleteService = async (serviceId: string) => {
    const { data, error } = await supabase.from('services').delete().eq('id', serviceId).select();
    if (error) {
      alert(error.message);
    } else if (data && data.length === 0) {
      alert("Delete failed! Your database security policies (RLS) blocked the action. Please ensure you ran the provided SQL fix in Supabase.");
    } else {
      setDeletingId(null);
      fetchDetails();
    }
  };

  const handleDeleteVehicle = async () => {
    const { data, error } = await supabase.from('vehicles').delete().eq('id', id).select();
    if (error) {
      alert(error.message);
    } else if (data && data.length === 0) {
      alert("Delete failed! Your database security policies (RLS) blocked the action. Please ensure you ran the provided SQL fix in Supabase.");
    } else {
      setDeletingId(null);
      navigate('/');
    }
  };

  const triggerDeleteVehicle = () => {
    setDeletingId('vehicle');
  };

  const triggerDeleteService = (serviceId: string) => {
    setDeletingId(serviceId);
  };


  const toggleTag = (tag: string) => {
    setServiceForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) 
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const sf = (key: string, val: string) => setServiceForm(prev => ({ ...prev, [key]: val }));

  const getServiceBadge = (type: string, tags: string[] = []) => {
    if (type === 'oil' || tags.includes('Periodic Maintenance')) return { label: '🛢️ Periodic Maintenance', color: 'bg-blue-100 text-blue-800' };
    return { label: '🔧 Service Record', color: 'bg-gray-100 text-gray-800' };
  };

  const getBrandName = () => {
    if (vehicle?.brands?.name) return vehicle.brands.name;
    if (vehicle?.custom_brand) return vehicle.custom_brand;
    return 'Unknown';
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
            {getBrandName()} {getModelName()}
            {vehicle.car_year ? ` (${vehicle.car_year})` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => generateServiceHistoryPDF(vehicle, services)}
            className="btn-ghost !p-2 !rounded-lg text-[var(--color-primary)]" title="Download PDF">
            <Download className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => navigate(`/vehicle/${id}/edit`)} 
            className="btn-ghost !p-2 !rounded-lg text-blue-600" title="Edit Vehicle">
            <Edit2 className="w-5 h-5" />
          </button>
          <button type="button" onClick={triggerDeleteVehicle} 
            className="btn-ghost !p-2 !rounded-lg text-red-600" title="Delete Vehicle">
            <Trash2 className="w-5 h-5" />
          </button>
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
            <p className="text-sm font-bold mt-0.5">{getBrandName()} {getModelName()}</p>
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
              <span className="font-bold text-sm">
                {editingServiceId ? 'Edit Service Record' : 'Record New Service'}
              </span>
            </div>
            <button onClick={() => { setShowForm(false); resetServiceForm(); }} className="text-white/70 hover:text-white text-xs font-medium">Cancel</button>
          </div>

          <form onSubmit={handleAddService} className="p-5 space-y-4">
            {/* Multi-Tags Selection */}
            <div>
              <label className="label">Service Category / Work Done</label>
              <div className="flex flex-wrap gap-2">
                {ALL_SERVICE_ITEMS.map(tag => (
                  <button key={tag} type="button" onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1
                      ${serviceForm.tags.includes(tag)
                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] text-white'
                        : 'bg-white text-[var(--color-muted-foreground)] border-[var(--color-border)] hover:border-gray-400'}`}>
                    {tag}
                    {serviceForm.tags.includes(tag) && <Check className="w-3 h-3 text-white" />}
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
            {(serviceForm.tags.includes('Periodic Maintenance')) && (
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
              const badge = getServiceBadge(service.service_type, service.tags || []);
              const isOverdue = service.reminder_date && new Date(service.reminder_date) <= new Date();
              return (
                <div key={service.id} className="card overflow-hidden hover:shadow-md transition-shadow">
                  {/* Card Header */}
                  <div className="flex items-center justify-between px-4 py-3 bg-[var(--color-muted)]">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${badge.color}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-[var(--color-muted-foreground)] flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {format(new Date(service.service_date), 'dd MMM yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => handleEditService(service)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors" title="Edit Service">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => triggerDeleteService(service.id)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="Delete Service">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                    <div className="p-4 space-y-3">
                      {/* Tags */}
                      {service.tags && service.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {service.tags.map(t => (
                            <span key={t} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-bold uppercase tracking-wider border border-gray-200">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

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

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Are you sure?</h3>
            <p className="text-sm text-gray-500 mb-6">
              {deletingId === 'vehicle' 
                ? "This will permanently delete this vehicle and all its service history. This cannot be undone."
                : "This will permanently delete this service record."}
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setDeletingId(null)} className="flex-1 btn-ghost border border-[var(--color-border)]">
                Cancel
              </button>
              <button type="button" onClick={() => deletingId === 'vehicle' ? handleDeleteVehicle() : handleDeleteService(deletingId)} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors">
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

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
