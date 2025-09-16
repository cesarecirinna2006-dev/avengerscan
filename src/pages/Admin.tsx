import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ComicManager from '@/components/admin/ComicManager';
import ChapterManager from '@/components/admin/ChapterManager';
import { BookOpen, FileText, Users, Settings, AlertTriangle } from 'lucide-react';

export default function Admin() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [hasError, setHasError] = useState(false);

  console.log('Admin page - user:', user?.email, 'loading:', loading, 'isAdmin:', isAdmin);

  useEffect(() => {
    console.log('Admin useEffect - user:', !!user, 'loading:', loading, 'isAdmin:', isAdmin);
    // Only redirect if we're certain the user is not admin (not just if there's a loading error)
    if (!loading && user && isAdmin === false) {
      console.log('Redirecting to home - user is not admin');
      navigate('/');
    }
  }, [user, loading, isAdmin, navigate]);

  // Show loading screen
  if (loading) {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Attendi la verifica del ruolo admin
  if (user && isAdmin === undefined) {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          <span>Verifico permessi admin...</span>
        </div>
      </div>
    );
  }

  // Show access denied for non-admin users
  if (!user || isAdmin === false) {
    return (
      <div className="container mx-auto py-8">
        <Alert className="max-w-md mx-auto">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Accesso negato. Sono richiesti privilegi di amministratore.
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2 w-full"
              onClick={() => navigate('/')}
            >
              Torna alla Home
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
        <p className="text-muted-foreground">Gestisci fumetti, capitoli e utenti</p>
      </div>

      <Tabs defaultValue="comics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="comics" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Fumetti
          </TabsTrigger>
          <TabsTrigger value="chapters" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Capitoli
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2" disabled>
            <Users className="h-4 w-4" />
            Utenti
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2" disabled>
            <Settings className="h-4 w-4" />
            Impostazioni
          </TabsTrigger>
        </TabsList>

        <TabsContent value="comics">
          <Card>
            <CardHeader>
              <CardTitle>Gestione Fumetti</CardTitle>
              <CardDescription>
                Crea, modifica ed elimina fumetti nella tua libreria
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ComicManager />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chapters">
          <Card>
            <CardHeader>
              <CardTitle>Gestione Capitoli</CardTitle>
              <CardDescription>
                Aggiungi e gestisci capitoli per i tuoi fumetti
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChapterManager />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Gestione Utenti</CardTitle>
              <CardDescription>
                Gestisci ruoli e permessi degli utenti (coming soon)
              </CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Impostazioni</CardTitle>
              <CardDescription>
                Configura le impostazioni del sito (coming soon)
              </CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}