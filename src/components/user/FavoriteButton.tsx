import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/hooks/useFavorites';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

interface FavoriteButtonProps {
  comicId: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}

export default function FavoriteButton({ 
  comicId, 
  variant = 'outline', 
  size = 'default',
  className 
}: FavoriteButtonProps) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!user) {
    return null; // Non mostrare il pulsante se l'utente non è loggato
  }

  const isFav = isFavorite(comicId);

  return (
    <Button
      variant={isFav ? 'default' : variant}
      size={size}
      onClick={() => toggleFavorite(comicId)}
      className={cn(
        'transition-colors duration-200',
        isFav && 'bg-red-500 hover:bg-red-600 text-white',
        className
      )}
    >
      <Heart 
        className={cn(
          'h-4 w-4 mr-2',
          isFav && 'fill-current'
        )} 
      />
      {isFav ? 'Nei preferiti' : 'Aggiungi ai preferiti'}
    </Button>
  );
}