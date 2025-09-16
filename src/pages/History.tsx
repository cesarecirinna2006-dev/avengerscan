import { Link } from 'react-router-dom';
import SiteHeader from '@/components/layout/SiteHeader';
import { CustomBreadcrumb } from '@/components/ui/custom-breadcrumb';
import ReadingHistoryCard from '@/components/user/ReadingHistoryCard';
import { useReadingHistory } from '@/hooks/useReadingHistory';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Clock, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function History() {
  const { user } = useAuth();
  const { readingHistory, loading, clearHistory } = useReadingHistory();
  
  const breadcrumbItems = [
    { title: 'Cronologia' }
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="container mx-auto px-4 py-8 animate-fade-in">
          <div className="space-y-6">
            <CustomBreadcrumb items={breadcrumbItems} />
            <div className="text-center py-12">
              <Clock className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Accesso richiesto</h3>
              <p className="text-muted-foreground mb-4">
                Devi effettuare il login per vedere la tua cronologia di lettura
              </p>
              <Button asChild>
                <Link to="/auth">Accedi</Link>
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="container mx-auto px-4 py-8 animate-fade-in">
          <div className="space-y-6">
            <CustomBreadcrumb items={breadcrumbItems} />
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-muted animate-pulse rounded-lg h-24" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      <main className="container mx-auto px-4 py-8 animate-fade-in">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <CustomBreadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">Cronologia di lettura</h1>
              <p className="text-muted-foreground">
                I capitoli che hai letto di recente ({readingHistory.length} elementi)
              </p>
            </div>
            
            {readingHistory.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="hover-scale">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Cancella cronologia
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-popover">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancellare la cronologia?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Questa azione cancellerà permanentemente tutta la tua cronologia di lettura. 
                      Non potrai più recuperare questi dati.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annulla</AlertDialogCancel>
                    <AlertDialogAction onClick={clearHistory} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Cancella cronologia
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>

          {readingHistory.length === 0 ? (
            <div className="text-center py-12 animate-fade-in">
              <Clock className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Nessuna lettura</h3>
              <p className="text-muted-foreground mb-4">
                Non hai ancora letto nessun capitolo
              </p>
              <Button asChild className="hover-scale">
                <Link to="/catalog">Inizia a leggere</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {readingHistory.map((item, index) => (
                <div 
                  key={item.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${Math.min(index * 100, 500)}ms` }}
                >
                  <ReadingHistoryCard item={item} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}