import { EnergyRecord } from '@/lib/types';

// Données exemple pour le démonstration
export const initialMockData: Omit<EnergyRecord, 'id'>[] = [
  {
    date: new Date('2024-01-15'),
    kwhTotal: 450,
    period: 'monthly',
    notes: 'Consommation hivernale avec chauffage électrique',
    tags: ['hiver', 'chauffage'],
    estimatedCost: 67.50,
    recordType: 'manual',
  },
  {
    date: new Date('2024-02-15'),
    kwhTotal: 390,
    period: 'monthly',
    notes: 'Légère amélioration mais encore froid',
    tags: ['hiver'],
    estimatedCost: 58.50,
    recordType: 'manual',
  },
  {
    date: new Date('2024-03-15'),
    kwhTotal: 320,
    period: 'monthly',
    notes: 'Début du printemps, baisse significative',
    tags: ['printemps', 'réduction'],
    estimatedCost: 48.00,
    recordType: 'manual',
  },
  {
    date: new Date('2024-04-15'),
    kwhTotal: 280,
    period: 'monthly',
    notes: 'Période idéale avec peu de chauffage',
    tags: ['printemps'],
    estimatedCost: 42.00,
    recordType: 'manual',
  },
  {
    date: new Date('2024-05-15'),
    kwhTotal: 310,
    period: 'monthly',
    notes: 'Début climatisation',
    tags: ['été', 'climatisation'],
    estimatedCost: 46.50,
    recordType: 'manual',
  },
  {
    date: new Date('2024-01-01'),
    kwhTotal: 850,
    period: 'quarterly',
    notes: 'T1 2024 - chauffage hiver',
    estimatedCost: 127.50,
    recordType: 'manual',
  },
  {
    date: new Date('2024-04-01'),
    kwhTotal: 920,
    period: 'quarterly',
    notes: 'T2 2024 - climatisation printemps/été',
    estimatedCost: 138.00,
    recordType: 'manual',
  },
];

// Fonction pour initialiser les données si le stockage est vide
export const initializeMockData = (): void => {
  if (typeof window !== 'undefined') {
    const existing = localStorage.getItem('energy-records');
    if (!existing || JSON.parse(existing).length === 0) {
      const records = initialMockData.map(record => ({
        ...record,
        id: typeof window !== 'undefined' ?
          (window.crypto?.randomUUID?.() ||
           Date.now().toString(36) + Math.random().toString(36).substr(2)) :
          'sample-' + Date.now(),
      }));
      localStorage.setItem('energy-records', JSON.stringify(records));
      console.log('Données exemple initialisées');
    }
  }
};

// New yearly data
export const year2024Data: Omit<EnergyRecord, 'id'>[] = [
  {
    date: new Date('2024-12-31'),
    kwhTotal: 3820,
    period: 'yearly',
    notes: 'Année 2024 complète - suivi régulier',
    tags: ['2024', 'résumé'],
    estimatedCost: 573.00,
    recordType: 'yearly',
  },
];