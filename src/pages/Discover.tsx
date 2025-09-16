import SiteHeader from '@/components/layout/SiteHeader';
import { CustomBreadcrumb } from '@/components/ui/custom-breadcrumb';
import RecommendationsSection from '@/components/recommendations/RecommendationsSection';

export default function Discover() {
  const breadcrumbItems = [
    { title: 'Scopri' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="space-y-6">
          <CustomBreadcrumb items={breadcrumbItems} />
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Scopri nuovi fumetti</h1>
            <p className="text-muted-foreground">
              Trova il tuo prossimo fumetto preferito con i nostri consigli personalizzati
            </p>
          </div>

          <RecommendationsSection />
        </div>
      </main>
    </div>
  );
}