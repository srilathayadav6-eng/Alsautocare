import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import type { Vehicle, Service } from '../types/database';

export const generateServiceHistoryPDF = (vehicle: Vehicle, services: Service[]) => {
  const doc = new jsPDF();
  const brandName = vehicle.brands?.name || vehicle.custom_brand || 'Unknown';
  const modelName = vehicle.models?.name || vehicle.custom_model || 'Unknown';

  // Header
  doc.setFontSize(22);
  doc.setTextColor(40, 40, 40);
  doc.text("AL's Auto Care - Service History", 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${format(new Date(), 'dd MMM yyyy HH:mm')}`, 14, 30);

  // Vehicle Info
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text("Vehicle Details", 14, 45);
  
  const vehicleData = [
    ["Vehicle Number", vehicle.car_number],
    ["Brand & Model", `${brandName} ${modelName}`],
    ["Owner Name", vehicle.customer_name],
    ["Phone Number", vehicle.phone],
    ["Car Year", vehicle.car_year?.toString() || 'N/A'],
  ];

  autoTable(doc, {
    startY: 50,
    head: [],
    body: vehicleData,
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
  });

  // Services Table
  const finalY = (doc as any).lastAutoTable.finalY || 50;
  doc.setFontSize(14);
  doc.text("Service Records", 14, finalY + 15);

  const tableRows = services.map(s => [
    format(new Date(s.service_date), 'dd MMM yyyy'),
    s.service_type === 'oil' ? 'Periodic Maintenance' : s.service_type,
    s.tags?.join(', ') || '-',
    s.present_km ? Number(s.present_km).toLocaleString() : '-',
    s.notes || '-'
  ]);

  autoTable(doc, {
    startY: finalY + 20,
    head: [['Date', 'Type', 'Tags / Work Done', 'KM Reading', 'Notes']],
    body: tableRows,
    headStyles: { fillColor: [0, 102, 204], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    styles: { fontSize: 9, cellPadding: 4 },
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
  }

  const safeCarNumber = (vehicle.car_number || '').replace(/[^a-zA-Z0-9-]/g, '_');
  const filename = `Service_History_${safeCarNumber}_${format(new Date(), 'yyyyMMdd')}.pdf`;
  
  // Use datauristring instead of blob to bypass Chrome/Vite blob unrevocation bugs
  const dataUri = doc.output('datauristring');
  const link = document.createElement('a');
  link.href = dataUri;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
