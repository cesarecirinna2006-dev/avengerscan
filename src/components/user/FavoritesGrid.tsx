import { Link } from 'react-router-dom';
import { useFavorites } from '@/hooks/useFavorites';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Heart, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export default function FavoritesGrid() {
  const { user } = useAuth();
  const { favorites, loading, removeFromFavorites } = useFavorites();
  const { toast } = useToast();

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          Devi effettuare il <Link to="/auth" className="text-primary hover:underline">login</Link> per vedere i tuoi preferiti
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <div className="aspect-[3/4] bg-muted animate-pulse" />
            <CardContent className="p-4 space-y-2">
              <div className="h-4 bg-muted animate-pulse rounded" />
              <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="text-center py-12">
        <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-semibold mb-2">Nessun preferito</h3>
        <p className="text-muted-foreground mb-4">
          Non hai ancora aggiunto nessun fumetto ai tuoi preferiti
        </p>
        <Button asChild>
          <Link to="/catalog">Esplora i fumetti</Link>
        </Button>
      </div>
    );
  }

  const handleRemove = async (comicId: string, comicTitle: string) => {
    if (confirm(`Rimuovere "${comicTitle}" dai preferiti?`)) {
      await removeFromFavorites(comicId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">I miei preferiti ({favorites.length})</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {favorites.map((favorite) => {
          const comic = favorite.comic;
          if (!comic) return null;

          return (
            <Card key={favorite.id} className="group overflow-hidden hover:shadow-lg transition-all duration-200">
              <div className="relative">
                <Link to={`/title/${comic.slug}`}>
                  {comic.cover_image_url ? (
                    <img
                      src={comic.cover_image_url}
                      alt={comic.title}
                      className="w-full aspect-[3/4] object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full aspect-[3/4] bg-muted flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </Link>
                
                {/* Pulsante rimozione */}
                <Button
                  size="sm"
                  variant="destructive"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                  onClick={() => handleRemove(comic.id, comic.title)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              
              <CardContent className="p-4 space-y-2">
                <Link to={`/title/${comic.slug}`}>
                  <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary transition-colors">
                    {comic.title}
                  </h3>
                </Link>
                
                {comic.author && (
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    di {comic.author}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <Badge variant={
                    comic.status === 'completed' ? 'default' :
                    comic.status === 'ongoing' ? 'secondary' :
                    comic.status === 'hiatus' ? 'outline' : 'destructive'
                  } className="text-xs">
                    {comic.status === 'ongoing' ? 'In corso' :
                     comic.status === 'completed' ? 'Completato' :
                     comic.status === 'hiatus' ? 'In pausa' : 'Cancellato'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}