'use client';

import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EnergyRecord } from '@/lib/types';
import { formatKwh, formatCurrency, deleteEnergyRecord } from '@/lib/energy';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface EnergyTableProps {
  data: EnergyRecord[];
  className?: string;
  showActions?: boolean;
}

export function EnergyTable({ data, className, showActions = true }: EnergyTableProps) {
  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce relevé ?')) {
      try {
        deleteEnergyRecord(id);
        toast.success('Relevé supprimé avec succès');
        window.location.reload(); // Refresh data
      } catch (error) {
        toast.error('Erreur lors de la suppression');
        console.error('Error deleting record:', error);
      }
    }
  };

  if (data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Historique des relevés</CardTitle>
          <CardDescription>Aucun relevé disponible</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Historique des relevés</CardTitle>
        <CardDescription>
          Liste détaillée de vos relevés de consommation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Période</TableHead>
                <TableHead className="text-right">Consommation</TableHead>
                <TableHead className="text-right">Coût estimé</TableHead>
                <TableHead className="hidden md:table-cell">Notes</TableHead>
                <TableHead className="hidden md:table-cell">Tags</TableHead>
                {showActions && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    {format(record.date, 'dd MMM yyyy', { locale: fr })}
                  </TableCell>
                  <TableCell className="capitalize">
                    {record.period === 'monthly' ? 'mensuelle' :
                     record.period === 'quarterly' ? 'trimestrielle' : 'annuelle'}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatKwh(record.kwhTotal)}
                  </TableCell>
                  <TableCell className="text-right">
                    {record.estimatedCost ? formatCurrency(record.estimatedCost) : '-'}
                  </TableCell>
                  <TableCell className="hidden md:table-cell max-w-xs truncate">
                    {record.notes || '-'}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {record.tags && record.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {record.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  {showActions && (
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(record.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Supprimer</span>
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}