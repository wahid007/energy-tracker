import { EnergyRecord, LocalStorageEnergyRecord } from '@/lib/types';

const STORAGE_KEY = 'energy-records';

// Convertir date ISO string vers Date et vice versa
export const serializeEnergyRecord = (record: EnergyRecord): LocalStorageEnergyRecord => ({
  ...record,
  date: record.date.toISOString(),
});

export const deserializeEnergyRecord = (record: LocalStorageEnergyRecord): EnergyRecord => ({
  ...record,
  date: new Date(record.date),
});

// Récupérer tous les enregistrements
export const getEnergyRecords = (): EnergyRecord[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const records = JSON.parse(stored) as LocalStorageEnergyRecord[];
    return records.map(deserializeEnergyRecord).sort((a, b) => b.date.getTime() - a.date.getTime());
  } catch (error) {
    console.error('Error loading energy records:', error);
    return [];
  }
};

// Utilitaire pour générer des ID uniques cross-browser
const generateId = (): string => {
  if (typeof window !== 'undefined') {
    if (window.crypto && window.crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback pour navigateurs anciens
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
  // Pour SSR - qui ne devrait pas exécuter cette fonction
  return 'ssr-fallback-' + Date.now();
};

// Ajouter un nouvel enregistrement
export const addEnergyRecord = (record: Omit<EnergyRecord, 'id'>): EnergyRecord => {
  const newRecord: EnergyRecord = {
    ...record,
    id: generateId(),
  };

  const existing = getEnergyRecords();
  const updated = [...existing, newRecord];

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.map(serializeEnergyRecord)));
  }

  return newRecord;
};

// Supprimer un enregistrement
export const deleteEnergyRecord = (id: string): void => {
  const records = getEnergyRecords();
  const filtered = records.filter(record => record.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered.map(serializeEnergyRecord)));
  }
};

// Mettre à jour un enregistrement
export const updateEnergyRecord = (id: string, updates: Partial<EnergyRecord>): EnergyRecord | null => {
  const records = getEnergyRecords();
  const index = records.findIndex(record => record.id === id);

  if (index === -1) return null;

  const updated = { ...records[index], ...updates };
  records[index] = updated;

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.map(serializeEnergyRecord)));
  }

  return updated;
};

// Filtrer par période
export const filterByPeriod = (records: EnergyRecord[], period: 'monthly' | 'quarterly' | 'yearly'): EnergyRecord[] => {
  return records.filter(record => record.period === period);
};

// Calculer statistiques
export const calculateEnergyStats = (records: EnergyRecord[]) => {
  if (records.length === 0) {
    return {
      totalConsumption: 0,
      averageConsumption: 0,
      maxConsumption: 0,
      minConsumption: 0,
      variation: 0,
      trend: 'stable' as const,
    };
  }

  const kwhValues = records.map(r => r.kwhTotal);
  const totalConsumption = kwhValues.reduce((sum, val) => sum + val, 0);
  const averageConsumption = totalConsumption / records.length;
  const maxConsumption = Math.max(...kwhValues);
  const minConsumption = Math.min(...kwhValues);
  const variation = maxConsumption - minConsumption;

  // Calculer tendance (simple comparaison des 3 derniers mois)
  try {
    const sortedRecords = [...records].sort((a, b) => a.date.getTime() - b.date.getTime());
    const lastThree = sortedRecords.slice(-3);
    if (lastThree.length >= 2) {
      const recent = lastThree.slice(-1)[0].kwhTotal;
      const older = lastThree.slice(-2, -1)[0].kwhTotal;
      const trend = recent > older ? 'up' : recent < older ? 'down' : 'stable';

      return { totalConsumption, averageConsumption, maxConsumption, minConsumption, variation, trend };
    }
  } catch {
    // Ignore errors in trend calculation
  }

  return { totalConsumption, averageConsumption, maxConsumption, minConsumption, variation, trend: 'stable' as const };
};

// Formatage des données
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
};

export const formatKwh = (kwh: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(kwh) + ' kWh';
};

// Générer des données exemples
export const generateMockData = (): EnergyRecord[] => [
  {
    id: '1',
    date: new Date(2025, 10, 1), // November 2025
    kwhTotal: 420,
    period: 'monthly',
    notes: 'Début des chauffages',
    tags: ['hiver', 'chauffage'],
    estimatedCost: 52.50,
    recordType: 'manual',
  },
  {
    id: '2',
    date: new Date(2025, 9, 1), // October 2025
    kwhTotal: 385,
    period: 'monthly',
    notes: 'Consommation normale',
    tags: ['automne'],
    estimatedCost: 46.25,
    recordType: 'manual',
  },
  {
    id: '3',
    date: new Date(2025, 8, 1), // September 2025
    kwhTotal: 310,
    period: 'monthly',
    notes: 'T2 2025',
    tags: ['automne'],
    estimatedCost: 38.75,
    recordType: 'quarterly',
  },
];