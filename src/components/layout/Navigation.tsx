'use client';

import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Zap, FileText, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';

interface NavigationProps {
  className?: string;
}

export function Navigation({ className }: NavigationProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const getActiveTab = () => {
    if (pathname?.includes('/quarterly')) return 'quarterly';
    if (pathname?.includes('/yearly')) return 'yearly';
    return 'monthly';
  };

  return (
    <header className={`sticky top-0 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 ${className}`}>
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Zap className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-semibold">EnergyTrack</h1>
        </div>

        <nav className="flex items-center gap-4">
          <Tabs value="overview" className="w-[400px]">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="monthly" className="h-9">
                <Link href="/">Mensuelle</Link>
              </TabsTrigger>
              <TabsTrigger value="quarterly" className="h-9">
                <Link href="/quarterly">Trimestrielle</Link>
              </TabsTrigger>
              <TabsTrigger value="yearly" className="h-9">
                <Link href="/yearly">Annuelle</Link>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-9 w-9"
              aria-label={theme === 'light' ? 'Activer mode sombre' : 'Activer mode clair'}
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>

            <Button variant="ghost" size="icon" asChild>
              <Link href="/add" className="h-9 w-9">
                <FileText className="h-4 w-4" />
                <span className="sr-only">Ajouter un relevé</span>
              </Link>
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}