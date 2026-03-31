import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import type { Brand, Model, Vehicle } from '../types/database';
import { Link } from 'react-router-dom';
import { Search, AlertCircle, Clock, CheckCircle2, Plus, Phone, ChevronRight, Download } from 'lucide-react';
import { isBefore, addDays, startOfDay } from 'date-fns';
import { exportAllDataToCSV } from '../lib/csv';

type VehicleWithStatus = Vehicle & {
  status: 'overdue' | 'upcoming' | 'normal' | 'unknown';
  latestReminder?: string;
};

export default function Dashboard() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [vehicles, setVehicles] = useState<VehicleWithStatus[]>([]);
  
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBrandsAndModels();
    fetchVehicles();
  }, []);

  const fetchBrandsAndModels = async () => {
    const [brandsRes, modelsRes] = await Promise.all([
      supabase.from('brands').select('*').order('name'),
      supabase.from('models').select('*').order('name')
    ]);
    if (brandsRes.data) setBrands(brandsRes.data);
    if (modelsRes.data) setModels(modelsRes.data);
  };

  const fetchVehicles = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('vehicles')
      .select(`
        *,
        brands(name),
        models(name),
        services(id, service_type, reminder_date, service_date)
      `)
      .order('created_at', { ascending: false });

    if (data) {
      const today = startOfDay(new Date());
      const thirtyDaysFromNow = addDays(today, 30);

      const mapped = data.map((v: any) => {
        const oilServices = (v.services || []).filter((s: any) => s.service_type === 'oil' && s.reminder_date);
        oilServices.sort((a: any, b: any) => new Date(b.service_date).getTime() - new Date(a.service_date).getTime());
        
        let status: 'overdue' | 'upcoming' | 'normal' | 'unknown' = 'unknown';
        let latestReminder = undefined;

        if (oilServices.length > 0) {
          const reminder = new Date(oilServices[0].reminder_date);
          latestReminder = oilServices[0].reminder_date;

          if (isBefore(reminder, today)) {
            status = 'overdue';
          } else if (isBefore(reminder, thirtyDaysFromNow)) {
            status = 'upcoming';
          } else {
            status = 'normal';
          }
        }

        return { ...v, status, latestReminder };
      });
      setVehicles(mapped);
    }
    setLoading(false);
  };

  const filteredModels = useMemo(() => {
    if (!selectedBrand) return [];
    return models.filter(m => m.brand_id === selectedBrand);
  }, [selectedBrand, models]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const matchBrand = selectedBrand ? v.brand_id === selectedBrand : true;
      const matchModel = selectedModel ? v.model_id === selectedModel : true;
      const matchSearch = searchQuery 
        ? v.car_number.toLowerCase().includes(searchQuery.toLowerCase()) || 
          v.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.phone.includes(searchQuery)
        : true;
      return matchBrand && matchModel && matchSearch;
    });
  }, [vehicles, selectedBrand, selectedModel, searchQuery]);

  // Summary counters
  const overdueCount = vehicles.filter(v => v.status === 'overdue').length;
  const upcomingCount = vehicles.filter(v => v.status === 'upcoming').length;
  const normalCount = vehicles.filter(v => v.status === 'normal').length;

  const StatusBadge = ({ status, reminder }: { status: string; reminder?: string }) => {
    const config: Record<string, { icon: any; cls: string; label: string }> = {
      overdue: { icon: AlertCircle, cls: 'status-overdue', label: 'Overdue' },
      upcoming: { icon: Clock, cls: 'status-upcoming', label: 'Upcoming' },
      normal: { icon: CheckCircle2, cls: 'status-normal', label: 'OK' },
      unknown: { icon: null, cls: 'status-unknown', label: 'No Data' },
    };
    const c = config[status] || config.unknown;
    const Icon = c.icon;
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.cls}`}>
        {Icon && <Icon className="w-3.5 h-3.5" />}
        {reminder ? `Due: ${new Date(reminder).toLocaleDateString('en-IN')}` : c.label}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--color-foreground)]">
            🚗 Vehicles Dashboard
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-0.5">
            {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} registered
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportAllDataToCSV} className="btn-ghost hidden md:inline-flex border border-[var(--color-border)]">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <Link to="/vehicle/new" className="btn-primary hidden md:inline-flex">
            <Plus className="w-4 h-4" /> Add Vehicle
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-3 sm:p-4 text-center">
          <div className="text-xl sm:text-2xl font-extrabold text-red-500">{overdueCount}</div>
          <div className="text-xs font-medium text-[var(--color-muted-foreground)] mt-1">🔴 Overdue</div>
        </div>
        <div className="card p-3 sm:p-4 text-center">
          <div className="text-xl sm:text-2xl font-extrabold text-yellow-500">{upcomingCount}</div>
          <div className="text-xs font-medium text-[var(--color-muted-foreground)] mt-1">🟡 Upcoming</div>
        </div>
        <div className="card p-3 sm:p-4 text-center">
          <div className="text-xl sm:text-2xl font-extrabold text-green-500">{normalCount}</div>
          <div className="text-xs font-medium text-[var(--color-muted-foreground)] mt-1">🟢 Normal</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
            <input
              type="text"
              placeholder="Search car no. / name / phone..."
              className="input-field !pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            value={selectedBrand}
            onChange={(e) => { setSelectedBrand(e.target.value); setSelectedModel(''); }}
            className="select-field"
          >
            <option value="">All Brands</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={!selectedBrand}
            className="select-field"
          >
            <option value="">All Models</option>
            {filteredModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
      </div>

      {/* Vehicle List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="spinner" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          {filteredVehicles.length === 0 ? (
            <div className="p-8 text-center text-[var(--color-muted-foreground)]">
              No vehicles found matching your criteria.
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {filteredVehicles.map((vehicle) => (
                <li key={vehicle.id}>
                  <Link
                    to={`/vehicle/${vehicle.id}`}
                    className="flex items-center justify-between p-4 hover:bg-[var(--color-muted)] active:bg-[var(--color-accent)] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[var(--color-primary)] uppercase tracking-wide">
                          {vehicle.car_number}
                        </span>
                        <StatusBadge status={vehicle.status} reminder={vehicle.latestReminder} />
                      </div>
                      <p className="text-sm text-[var(--color-foreground)] mt-1 font-medium truncate">
                        {vehicle.customer_name}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {vehicle.brands?.name || vehicle.custom_brand || ''} {vehicle.models?.name || vehicle.custom_model || ''}
                          {vehicle.car_year ? ` (${vehicle.car_year})` : ''}
                        </span>
                        {vehicle.phone && (
                          <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted-foreground)]">
                            <Phone className="w-3 h-3" /> {vehicle.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[var(--color-muted-foreground)] flex-shrink-0 ml-2" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
