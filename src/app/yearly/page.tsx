import { EnergyDashboard } from '@/components/energy/EnergyDashboard';

export default function YearlyPage() {
  return (
    <div className="container mx-auto py-6 px-4">
      <EnergyDashboard period="yearly" />
    </div>
  );
}

export const metadata = {
  title: 'Relevés Annuel - EnergyTrack',
  description: 'Vue annuelle de votre consommation électrique',
};