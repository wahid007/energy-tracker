'use client';

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EnergyRecord } from '@/lib/types';

interface EnergyChartProps {
  data: EnergyRecord[];
  className?: string;
  chartType?: 'bar' | 'line';
}

export function EnergyChart({ data, className, chartType = 'line' }: EnergyChartProps) {
  if (data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Graphique de consommation</CardTitle>
          <CardDescription>Aucune donnée disponible</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[300px] items-center justify-center text-muted-foreground">
            Commencez par ajouter vos premiers relevés
          </div>
        </CardContent>
      </Card>
    );
  }

  // Trier et préparer les données
  const sortedData = [...data]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map(record => ({
      ...record,
      formattedDate: format(record.date, chartType === 'line' ? 'MMM yy' : 'MMM yyyy', { locale: fr }),
      consumption: record.kwhTotal,
    }));

  const ChartComponent = chartType === 'bar' ? BarChart : LineChart;
  const DataElement = chartType === 'bar' ? Bar : Line;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Évolution de la consommation</CardTitle>
        <CardDescription>
          {data.length} relev{data.length > 1 ? 's' : 'é'} au total
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ChartComponent data={sortedData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="formattedDate"
                stroke="currentColor"
                className="text-xs"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="currentColor"
                className="text-xs"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value} kWh`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-3 shadow-sm">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col space-y-1">
                            <span className="text-sm text-muted-foreground">Date</span>
                            <span className="font-bold">
                              {format(payload[0].payload.date, "PPP", { locale: fr })}
                            </span>
                          </div>
                          <div className="flex flex-col space-y-1">
                            <span className="text-sm text-muted-foreground">Consommation</span>
                            <span className="font-bold">
                              {payload[0].value} kWh
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <DataElement
                dataKey="consumption"
                fill="currentColor"
                className="text-primary"
                {...(chartType === 'line' ? { stroke: 'currentColor', strokeWidth: 2, dot: { fill: 'currentColor', strokeWidth: 2, r: 4 } } : {})}
              />
            </ChartComponent>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}