import SiteHeader from '@/components/layout/SiteHeader';
import { CustomBreadcrumb } from '@/components/ui/custom-breadcrumb';
import BookmarksList from '@/components/bookmarks/BookmarksList';

export default function Bookmarks() {
  const breadcrumbItems = [
    { title: 'Segnalibri' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="space-y-6">
          <CustomBreadcrumb items={breadcrumbItems} />
          <BookmarksList />
        </div>
      </main>
    </div>
  );
}