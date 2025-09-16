import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Comment {
  id: string;
  user_id: string;
  comic_id: string;
  content: string;
  rating: number | null;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  user_email?: string; // Verrà popolato via join se necessario
}

export const useComments = (comicId?: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();

  const fetchComments = async () => {
    if (!comicId) {
      setComments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Gli admin possono vedere tutti i commenti, gli altri solo quelli approvati + i propri
      let query = supabase
        .from('comments')
        .select('*')
        .eq('comic_id', comicId);

      if (!isAdmin) {
        // Per gli utenti normali: commenti approvati OR i propri commenti
        if (user) {
          query = query.or(`is_approved.eq.true,user_id.eq.${user.id}`);
        } else {
          query = query.eq('is_approved', true);
        }
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setComments(data || []);
    } catch (error: any) {
      console.error('Error fetching comments:', error);
      toast({
        title: "Errore",
        description: "Impossibile caricare i commenti",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [comicId, user, isAdmin]);

  const addComment = async (content: string, rating?: number) => {
    if (!user || !comicId) {
      toast({
        title: "Accesso richiesto",
        description: "Devi effettuare il login per commentare",
        variant: "destructive"
      });
      return false;
    }

    if (!content.trim()) {
      toast({
        title: "Errore",
        description: "Il commento non può essere vuoto",
        variant: "destructive"
      });
      return false;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase
        .from('comments')
        .insert({
          user_id: user.id,
          comic_id: comicId,
          content: content.trim(),
          rating: rating || null
        });

      if (error) throw error;

      toast({
        title: "Commento aggiunto",
        description: isAdmin 
          ? "Il tuo commento è stato pubblicato"
          : "Il tuo commento è in attesa di approvazione"
      });

      fetchComments(); // Ricarica i commenti
      return true;
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast({
        title: "Errore",
        description: "Impossibile aggiungere il commento",
        variant: "destructive"
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const updateComment = async (commentId: string, content: string, rating?: number) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('comments')
        .update({
          content: content.trim(),
          rating: rating || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', commentId)
        .eq('user_id', user.id); // Sicurezza aggiuntiva

      if (error) throw error;

      toast({
        title: "Commento aggiornato",
        description: "Il tuo commento è stato aggiornato con successo"
      });

      fetchComments();
      return true;
    } catch (error: any) {
      console.error('Error updating comment:', error);
      toast({
        title: "Errore",
        description: "Impossibile aggiornare il commento",
        variant: "destructive"
      });
      return false;
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id); // Sicurezza aggiuntiva per utenti normali

      if (error) throw error;

      toast({
        title: "Commento eliminato",
        description: "Il commento è stato eliminato con successo"
      });

      fetchComments();
      return true;
    } catch (error: any) {
      console.error('Error deleting comment:', error);
      toast({
        title: "Errore",
        description: "Impossibile eliminare il commento",
        variant: "destructive"
      });
      return false;
    }
  };

  const approveComment = async (commentId: string) => {
    if (!isAdmin) return false;

    try {
      const { error } = await supabase
        .from('comments')
        .update({ is_approved: true })
        .eq('id', commentId);

      if (error) throw error;

      toast({
        title: "Commento approvato",
        description: "Il commento è stato approvato e pubblicato"
      });

      fetchComments();
      return true;
    } catch (error: any) {
      console.error('Error approving comment:', error);
      toast({
        title: "Errore",
        description: "Impossibile approvare il commento",
        variant: "destructive"
      });
      return false;
    }
  };

  const getAverageRating = () => {
    const ratingsOnly = comments
      .filter(comment => comment.rating && comment.is_approved)
      .map(comment => comment.rating!);
    
    if (ratingsOnly.length === 0) return null;
    
    const average = ratingsOnly.reduce((sum, rating) => sum + rating, 0) / ratingsOnly.length;
    return Math.round(average * 10) / 10; // Arrotonda a 1 decimale
  };

  return {
    comments,
    loading,
    submitting,
    addComment,
    updateComment,
    deleteComment,
    approveComment,
    getAverageRating,
    refreshComments: fetchComments
  };
};