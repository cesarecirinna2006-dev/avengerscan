import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

export interface Bookmark {
  id: string;
  user_id: string;
  comic_id: string;
  chapter_id: string;
  page_number: number;
  note?: string;
  created_at: string;
  updated_at: string;
}

export const useBookmarks = (comicId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: bookmarks = [], isLoading } = useQuery({
    queryKey: ["bookmarks", user?.id, comicId],
    queryFn: async () => {
      if (!user?.id) return [];

      const query = supabase
        .from("bookmarks")
        .select(`
          *,
          comics (title, cover_image_url),
          chapters (chapter_number, title)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (comicId) {
        query.eq("comic_id", comicId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const addBookmark = useMutation({
    mutationFn: async ({ 
      comicId, 
      chapterId, 
      pageNumber, 
      note 
    }: { 
      comicId: string;
      chapterId: string;
      pageNumber: number;
      note?: string;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("bookmarks")
        .insert([{
          user_id: user.id,
          comic_id: comicId,
          chapter_id: chapterId,
          page_number: pageNumber,
          note,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast({ title: "Segnalibro aggiunto!" });
    },
  });

  const updateBookmark = useMutation({
    mutationFn: async ({ 
      bookmarkId, 
      pageNumber, 
      note 
    }: { 
      bookmarkId: string;
      pageNumber?: number;
      note?: string;
    }) => {
      const updateData: any = {};
      if (pageNumber !== undefined) updateData.page_number = pageNumber;
      if (note !== undefined) updateData.note = note;

      const { data, error } = await supabase
        .from("bookmarks")
        .update(updateData)
        .eq("id", bookmarkId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast({ title: "Segnalibro aggiornato!" });
    },
  });

  const deleteBookmark = useMutation({
    mutationFn: async (bookmarkId: string) => {
      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("id", bookmarkId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast({ title: "Segnalibro eliminato" });
    },
  });

  return {
    bookmarks,
    isLoading,
    addBookmark,
    updateBookmark,
    deleteBookmark,
  };
};