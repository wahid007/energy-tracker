// Types principaux pour le suivi de consommation électrique

export interface EnergyRecord {
  id: string;
  date: Date;
  kwhTotal: number;
  period: 'monthly' | 'quarterly' | 'yearly';
  notes?: string;
  tags?: string[];
  estimatedCost?: number;
  recordType: 'manual' | 'calculated';
}

export interface EnergyPeriod {
  label: string;
  value: 'monthly' | 'quarterly' | 'yearly';
}

export interface EnergyStats {
  totalConsumption: number;
  averageConsumption: number;
  maxConsumption: number;
  minConsumption: number;
  variation: number;
  trend: 'up' | 'down' | 'stable';
}

export interface EnergyFormData {
  date: Date;
  kwhTotal: number;
  notes?: string;
  tags?: string;
}

// Fonctions utilitaires de conversion
export const ENERGY_PERIODS: EnergyPeriod[] = [
  { label: 'Mensuelle', value: 'monthly' },
  { label: 'Trimestrielle', value: 'quarterly' },
  { label: 'Annuelle', value: 'yearly' },
];

export interface LocalStorageEnergyRecord extends Omit<EnergyRecord, 'date'> {
  date: string; // ISO string for JSON storage
}