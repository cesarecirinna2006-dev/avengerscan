import { Link } from 'react-router-dom';
import SiteHeader from '@/components/layout/SiteHeader';
import { CustomBreadcrumb } from '@/components/ui/custom-breadcrumb';
import FavoritesGrid from '@/components/user/FavoritesGrid';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

export default function Favorites() {
  const breadcrumbItems = [
    { title: 'Preferiti' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <CustomBreadcrumb items={breadcrumbItems} />
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">I miei preferiti</h1>
            <p className="text-muted-foreground">
              Tutti i fumetti che hai aggiunto ai tuoi preferiti
            </p>
          </div>

          <FavoritesGrid />
        </div>
      </main>
    </div>
  );
}