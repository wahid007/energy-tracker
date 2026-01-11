import { EnergyDashboard } from '@/components/energy/EnergyDashboard';

export default function QuarterlyPage() {
  return (
    <div className="container mx-auto py-6 px-4">
      <EnergyDashboard period="quarterly" />
    </div>
  );
}

export const metadata = {
  title: 'Relevés Trimestriels - EnergyTrack',
  description: 'Vue trimestrielle de votre consommation électrique',
};