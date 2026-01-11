'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Zap, TrendingUp, TrendingDown, Minus, Download } from 'lucide-react';
import { formatCurrency, formatKwh, calculateEnergyStats } from '@/lib/energy';
import { EnergyRecord } from '@/lib/types';
import { EnergyChart } from '@/components/energy/EnergyChart';
import { EnergyTable } from '@/components/energy/EnergyTable';
import { EnergyInputForm } from '@/components/energy/EnergyInputForm';
import { Toaster } from 'sonner';

interface EnergyDashboardProps {
  className?: string;
  period?: 'monthly' | 'quarterly' | 'yearly';
}

export function EnergyDashboard({ className, period = 'monthly' }: EnergyDashboardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [records, setRecords] = useState<EnergyRecord[]>([]);
  const [isClient, setIsClient] = useState(false);

  // Ensure we only run on client-side to avoid hydration issues
  useEffect(() => {
    setIsClient(true);

    // Initialize client-side data
    if (typeof window !== 'undefined') {
      import('@/lib/initial-data').then(({ initializeMockData }) => {
        initializeMockData();
      });

      import('@/lib/energy').then(({ getEnergyRecords }) => {
        const allRecords = getEnergyRecords();
        setRecords(allRecords.filter(record => record.period === period));
      });
    }
  }, [period]);

  // Only calculate stats on client-side
  const stats = useMemo(() => {
    if (!isClient) return {
      totalConsumption: 0,
      averageConsumption: 0,
      maxConsumption: 0,
      minConsumption: 0,
      variation: 0,
      trend: 'stable' as const,
    };
    return calculateEnergyStats(records);
  }, [records, isClient]);

  const handleAddSuccess = () => {
    setShowAddForm(false);
    if (typeof window !== 'undefined') {
      import('@/lib/energy').then(({ getEnergyRecords }) => {
        const allRecords = getEnergyRecords();
        setRecords(allRecords.filter(record => record.period === period));
      });
    }
  };

  const TrendIcon = {
    up: TrendingUp,
    down: TrendingDown,
    stable: Minus,
  }[stats.trend];

  const handleExport = () => {
    if (typeof window !== 'undefined' && records.length > 0) {
      import('@/lib/export').then(({ exportEnergyRecords }) => {
        exportEnergyRecords(records, period);
      });
    }
  };

  const StatsCard = ({ title, value, description, icon: Icon }: {
    title: string;
    value: string;
    description: string;
    icon: React.ElementType;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );

  // Don't calculate actual stats until client-side hydration
  if (!isClient) {
    return (
      <div className={className}>
        <div className="container mx-auto space-y-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Tableau de bord</h1>
              <p className="text-muted-foreground">
                Consommation {period === 'monthly' ? 'mensuelle' : period === 'quarterly' ? 'trimestrielle' : 'annuelle'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <Toaster />
      <div className="container mx-auto space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Tableau de bord</h1>
            <p className="text-muted-foreground">
              Consommation {period === 'monthly' ? 'mensuelle' : period === 'quarterly' ? 'trimestrielle' : 'annuelle'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={records.length === 0}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button onClick={() => setShowAddForm(!showAddForm)}>
              {showAddForm ? 'Annuler' : '+ Nouveau relevé'}
            </Button>
          </div>
        </div>

        {showAddForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Ajouter un relevé</CardTitle>
              <CardDescription>Saisissez les données de consommation</CardDescription>
            </CardHeader>
            <CardContent>
              <EnergyInputForm onSuccess={handleAddSuccess} />
            </CardContent>
          </Card>
        )}

        {records.length > 0 ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <StatsCard
                title="Consommation totale"
                value={formatKwh(stats.totalConsumption)}
                description={`Sur ${records.length} relev${records.length > 1 ? 's' : 'é'}`}
                icon={Zap}
              />
              <StatsCard
                title="Consommation moyenne"
                value={formatKwh(stats.averageConsumption)}
                description="Par période"
                icon={Zap}
              />
              <StatsCard
                title="Consommation max"
                value={formatKwh(stats.maxConsumption)}
                description="Valeur la plus élevée"
                icon={TrendingUp}
              />
              <StatsCard
                title="Tendance récente"
                value={stats.trend === 'up' ? 'Augmentation' : stats.trend === 'down' ? 'Baisse' : 'Stable'}
                description="Derniers relevés"
                icon={TrendIcon}
              />
            </div>

            <Tabs defaultValue="chart" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="chart">Vue graphique</TabsTrigger>
                <TabsTrigger value="table">Vue détaillée</TabsTrigger>
              </TabsList>
              <TabsContent value="chart">
                <EnergyChart data={records} />
              </TabsContent>
              <TabsContent value="table">
                <EnergyTable data={records} />
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Ajoutez vos premières données</CardTitle>
              <CardDescription>
                Créez votre premier relevé de consommation pour commencer le suivi
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setShowAddForm(true)}>
                <Zap className="mr-2 h-4 w-4" />
                Ajouter un relevé
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}