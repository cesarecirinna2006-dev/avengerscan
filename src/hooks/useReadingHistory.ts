import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface ReadingHistoryItem {
  id: string;
  user_id: string;
  comic_id: string;
  chapter_id: string;
  last_read_at: string;
  progress: number;
  comic?: {
    id: string;
    title: string;
    slug: string;
    cover_image_url: string | null;
  };
  chapter?: {
    id: string;
    chapter_number: number;
    title: string | null;
  };
}

export const useReadingHistory = () => {
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchReadingHistory = async () => {
    if (!user) {
      setReadingHistory([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reading_history')
        .select(`
          *,
          comic:comics(
            id,
            title,
            slug,
            cover_image_url
          ),
          chapter:chapters(
            id,
            chapter_number,
            title
          )
        `)
        .eq('user_id', user.id)
        .order('last_read_at', { ascending: false });

      if (error) throw error;
      setReadingHistory(data || []);
    } catch (error: any) {
      console.error('Error fetching reading history:', error);
      toast({
        title: "Errore",
        description: "Impossibile caricare la cronologia di lettura",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReadingHistory();
  }, [user]);

  const markAsRead = async (comicId: string, chapterId: string, progress: number = 1.0) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('reading_history')
        .upsert({
          user_id: user.id,
          comic_id: comicId,
          chapter_id: chapterId,
          progress: progress,
          last_read_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,chapter_id'
        });

      if (error) throw error;

      // Ricarica solo se necessario (non mostrare toast per non disturbare la lettura)
      fetchReadingHistory();
    } catch (error: any) {
      console.error('Error marking as read:', error);
    }
  };

  const getLastReadChapter = (comicId: string) => {
    const comicHistory = readingHistory.filter(item => item.comic_id === comicId);
    if (comicHistory.length === 0) return null;
    
    // Ordina per numero di capitolo crescente per trovare l'ultimo letto
    const sortedHistory = comicHistory.sort((a, b) => {
      const aChapterNum = a.chapter?.chapter_number || 0;
      const bChapterNum = b.chapter?.chapter_number || 0;
      return bChapterNum - aChapterNum;
    });
    
    return sortedHistory[0];
  };

  const isChapterRead = (chapterId: string) => {
    return readingHistory.some(item => item.chapter_id === chapterId && item.progress >= 1.0);
  };

  const getReadingProgress = (comicId: string) => {
    // Calcola la percentuale di capitoli letti per un fumetto
    const comicHistory = readingHistory.filter(item => item.comic_id === comicId);
    if (comicHistory.length === 0) return 0;
    
    const readChapters = comicHistory.filter(item => item.progress >= 1.0).length;
    return readChapters;
  };

  const clearHistory = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('reading_history')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Cronologia cancellata",
        description: "La tua cronologia di lettura è stata cancellata"
      });

      fetchReadingHistory();
    } catch (error: any) {
      console.error('Error clearing history:', error);
      toast({
        title: "Errore",
        description: "Impossibile cancellare la cronologia",
        variant: "destructive"
      });
    }
  };

  return {
    readingHistory,
    loading,
    markAsRead,
    getLastReadChapter,
    isChapterRead,
    getReadingProgress,
    clearHistory,
    refreshHistory: fetchReadingHistory
  };
};