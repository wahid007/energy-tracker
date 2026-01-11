import { EnergyInputForm } from '@/components/energy/EnergyInputForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function AddPage() {
  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-4">
        <Button asChild variant="ghost">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au tableau de bord
          </Link>
        </Button>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Ajouter un relevé de consommation</CardTitle>
          <CardDescription>
            Saisissez les données de votre relevé de consommation électrique. Tous les champs marqués * sont obligatoires.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EnergyInputForm onSuccess={() => window.location.href = '/'} />
        </CardContent>
      </Card>
    </div>
  );
}

export const metadata = {
  title: 'Ajouter un relevé - EnergyTrack',
  description: 'Ajouter un nouveau relevé de consommation électrique',
};