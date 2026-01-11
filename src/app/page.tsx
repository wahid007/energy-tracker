import { EnergyDashboard } from '@/components/energy/EnergyDashboard';
import { generateMockData } from '@/lib/energy';
import { EnergyRecord } from '@/lib/types';

export default function Home() {
  return (
    <div className="container mx-auto py-6 px-4">
      <EnergyDashboard period="monthly" />
    </div>
  );
}
