import SiteHeader from '@/components/layout/SiteHeader';
import { CustomBreadcrumb } from '@/components/ui/custom-breadcrumb';
import UserStatsDisplay from '@/components/stats/UserStatsDisplay';

export default function Stats() {
  const breadcrumbItems = [
    { title: 'Statistiche' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="space-y-6">
          <CustomBreadcrumb items={breadcrumbItems} />
          <UserStatsDisplay />
        </div>
      </main>
    </div>
  );
}