import SiteHeader from '@/components/layout/SiteHeader';
import { CustomBreadcrumb } from '@/components/ui/custom-breadcrumb';
import ReadingListManager from '@/components/readinglists/ReadingListManager';

export default function ReadingLists() {
  const breadcrumbItems = [
    { title: 'Liste di lettura' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="space-y-6">
          <CustomBreadcrumb items={breadcrumbItems} />
          <ReadingListManager />
        </div>
      </main>
    </div>
  );
}