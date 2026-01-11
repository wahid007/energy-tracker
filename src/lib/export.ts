import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { EnergyRecord } from '@/lib/types';

// Formatter pour CSV avec gestion des virgules et guillemets
const escapeCsv = (value: string | number | undefined): string => {
  if (value === null || value === undefined) return '';
  const stringValue = String(value);

  // Échapper les guillemets et envelopper la valeur si elle contient des virgules ou des guillemets
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
};

// Générer CSV pour les relevés
export const generateEnergyCSV = (records: EnergyRecord[]): string => {
  if (records.length === 0) {
    return '';
  }

  const headers = [
    'Date',
    'Période',
    'Consommation (kWh)',
    'Coût estimé (€)',
    'Notes',
    'Tags',
    'Type de relevé',
  ];

  const csvLines: string[] = [headers.join(',')];

  records.forEach(record => {
    const line = [
      format(record.date, 'yyyy-MM-dd', { locale: fr }),
      record.period,
      record.kwhTotal.toString(),
      record.estimatedCost?.toString()?.replace('.', ',') || '0',
      record.notes || '',
      record.tags?.join('; ') || '',
      record.recordType,
    ];

    csvLines.push(line.map(escapeCsv).join(','));
  });

  return csvLines.join('\n');
};

// Télécharger le fichier CSV
export const downloadCSV = (content: string, filename: string): void => {
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// Générer et télécharger le CSV
export const exportEnergyRecords = (
  records: EnergyRecord[],
  period?: 'monthly' | 'quarterly' | 'yearly'
): void => {
  const csv = generateEnergyCSV(records);

  if (!csv) {
    console.warn('Aucune donnée à exporter');
    return;
  }

  const periodLabel = period ? {
    monthly: 'mensuelle',
    quarterly: 'trimestrielle',
    yearly: 'annuelle'
  }[period] : 'complete';

  const filename = `export_consommation_${periodLabel}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  downloadCSV(csv, filename);
};

// Fonction utilitaire pour table HTML vers CSV
export const exportTableToCSV = (tableId: string, filename?: string): void => {
  const table = document.getElementById(tableId);
  if (!table) {
    console.error('Table non trouvée:', tableId);
    return;
  }

  const rows = table.querySelectorAll('tr');
  const csvLines: string[] = [];

  rows.forEach(row => {
    const cells = row.querySelectorAll('th, td');
    const rowData: string[] = [];

    cells.forEach(cell => {
      const text = cell.textContent?.trim() || '';
      rowData.push(escapeCsv(text));
    });

    csvLines.push(rowData.join(','));
  });

  const csvContent = csvLines.join('\n');
  downloadCSV(
    csvContent,
    filename || `tableau_${format(new Date(), 'yyyy-MM-dd')}.csv`
  );
};