'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { addEnergyRecord } from '@/lib/energy';

const formSchema = z.object({
  date: z.date({
    required_error: "Une date est requise.",
  }),
  kwhTotal: z.number()
    .min(0, "La consommation doit être positive")
    .max(10000, "La consommation semble trop élevée"),
  period: z.enum(['monthly', 'quarterly', 'yearly']),
  notes: z.string().optional(),
  tags: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EnergyInputFormProps {
  className?: string;
  onSuccess?: () => void;
}

export function EnergyInputForm({ className, onSuccess }: EnergyInputFormProps) {
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      kwhTotal: 0,
      period: 'monthly',
      notes: '',
      tags: '',
    },
  });

  function onSubmit(values: FormValues) {
    try {
      const record = addEnergyRecord({
        date: values.date,
        kwhTotal: values.kwhTotal,
        period: values.period,
        notes: values.notes,
        tags: values.tags?.split(',').map(tag => tag.trim()).filter(Boolean),
        estimatedCost: values.kwhTotal * 0.15, // Exemple: 0.15€ par kWh
        recordType: 'manual',
      });

      toast.success('Consommation ajoutée avec succès!');
      form.reset();

      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'ajout de la consommation.');
      console.error('Error adding energy record:', error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={cn("space-y-6", className)}>
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date de relevé</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: fr })
                      ) : (
                        <span>Sélectionnez une date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("2024-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="kwhTotal"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Consommation totale (kWh)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="e.g., 420.5"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
              </FormControl>
              <FormDescription>
                Valeur lue sur votre compteur ou facture
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="period"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Période relevé</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une période" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="monthly">Mensuel</SelectItem>
                  <SelectItem value="quarterly">Trimestriel</SelectItem>
                  <SelectItem value="yearly">Annuel</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Fréquence du relevé
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Note (optionnel)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Notes supplémentaires (vacances, température particulière, etc.)"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Détails sur la période de relevé
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags (optionnel)</FormLabel>
              <FormControl>
                <Input
                  placeholder="hiver, vacances, chauffage (séparés par des virgules)"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Mots-clefs pour organiser vos relevés
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">
          Ajouter le relevé
        </Button>
      </form>
    </Form>
  );
}