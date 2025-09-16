import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Favorite {
  id: string;
  user_id: string;
  comic_id: string;
  created_at: string;
  comic?: {
    id: string;
    title: string;
    slug: string;
    cover_image_url: string | null;
    author: string | null;
    status: string;
  };
}

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchFavorites = async () => {
    if (!user) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          *,
          comic:comics(
            id,
            title,
            slug,
            cover_image_url,
            author,
            status
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFavorites(data || []);
    } catch (error: any) {
      console.error('Error fetching favorites:', error);
      toast({
        title: "Errore",
        description: "Impossibile caricare i preferiti",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  const addToFavorites = async (comicId: string) => {
    if (!user) {
      toast({
        title: "Accesso richiesto",
        description: "Devi effettuare il login per aggiungere ai preferiti",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          comic_id: comicId
        });

      if (error) throw error;

      toast({
        title: "Aggiunto ai preferiti",
        description: "Il fumetto è stato aggiunto ai tuoi preferiti"
      });

      fetchFavorites(); // Ricarica la lista
    } catch (error: any) {
      if (error.code === '23505') { // Unique constraint violation
        toast({
          title: "Già nei preferiti",
          description: "Questo fumetto è già nei tuoi preferiti",
          variant: "destructive"
        });
      } else {
        console.error('Error adding to favorites:', error);
        toast({
          title: "Errore",
          description: "Impossibile aggiungere ai preferiti",
          variant: "destructive"
        });
      }
    }
  };

  const removeFromFavorites = async (comicId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('comic_id', comicId);

      if (error) throw error;

      toast({
        title: "Rimosso dai preferiti",
        description: "Il fumetto è stato rimosso dai tuoi preferiti"
      });

      fetchFavorites(); // Ricarica la lista
    } catch (error: any) {
      console.error('Error removing from favorites:', error);
      toast({
        title: "Errore",
        description: "Impossibile rimuovere dai preferiti",
        variant: "destructive"
      });
    }
  };

  const isFavorite = (comicId: string) => {
    return favorites.some(fav => fav.comic_id === comicId);
  };

  const toggleFavorite = async (comicId: string) => {
    if (isFavorite(comicId)) {
      await removeFromFavorites(comicId);
    } else {
      await addToFavorites(comicId);
    }
  };

  return {
    favorites,
    loading,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    toggleFavorite,
    refreshFavorites: fetchFavorites
  };
};