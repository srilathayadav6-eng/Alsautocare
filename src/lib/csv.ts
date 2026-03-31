import { supabase } from './supabase';
import { format } from 'date-fns';

export async function exportAllDataToCSV() {
  try {
    // Fetch all vehicles
    const { data: vehicles, error: vError } = await supabase
      .from('vehicles')
      .select('*, brands(name), models(name)');

    if (vError) throw vError;

    // Fetch all services
    const { data: services, error: sError } = await supabase
      .from('services')
      .select('*');

    if (sError) throw sError;

    // Map services to vehicle data
    const rows = [];
    
    // Header row
    rows.push([
      'Vehicle Number',
      'Brand',
      'Model',
      'Customer Name',
      'Phone',
      'Car Year',
      'Service Date',
      'Service Type',
      'Work Done / Tags',
      'KM Reading',
      'Notes'
    ].join(','));

    // If no vehicles, just export empty
    if (!vehicles || vehicles.length === 0) {
      alert("No data to export");
      return;
    }

    // Populate rows
    vehicles.forEach(v => {
      const vServices = services?.filter(s => s.vehicle_id === v.id) || [];
      const brandName = v.brands?.name || v.custom_brand || 'Unknown';
      const modelName = v.models?.name || v.custom_model || 'Unknown';
      const year = v.car_year || '';

      if (vServices.length === 0) {
        // Vehicle with no services
        rows.push([
          `"${v.car_number}"`,
          `"${brandName}"`,
          `"${modelName}"`,
          `"${v.customer_name}"`,
          `"${v.phone}"`,
          `"${year}"`,
          // Empty service fields
          `""`, `""`, `""`, `""`, `""`
        ].join(','));
      } else {
        // One row per service
        vServices.forEach(s => {
          const type = s.service_type === 'oil' ? 'Periodic Maintenance' : s.service_type;
          const tags = s.tags ? s.tags.join('; ') : '';
          const km = s.present_km ? s.present_km.toString() : '';
          const notes = s.notes ? s.notes.replace(/"/g, '""') : ''; // Escape quotes for CSV

          rows.push([
            `"${v.car_number}"`,
            `"${brandName}"`,
            `"${modelName}"`,
            `"${v.customer_name}"`,
            `"${v.phone}"`,
            `"${year}"`,
            `"${s.service_date ? format(new Date(s.service_date), 'yyyy-MM-dd') : ''}"`,
            `"${type}"`,
            `"${tags}"`,
            `"${km}"`,
            `"${notes}"`
          ].join(','));
        });
      }
    });

    // Create and download file
    const csvContent = rows.join('\n');
    const dataUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
    const link = document.createElement("a");
    link.href = dataUri;
    link.download = `ALS_Auto_Care_All_Data_${format(new Date(), 'yyyyMMdd')}.csv`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  } catch (error: any) {
    console.error("Export failed:", error);
    alert(`Export failed: ${error.message}`);
  }
}
