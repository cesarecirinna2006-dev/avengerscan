import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

export interface ReadingList {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReadingListComic {
  id: string;
  reading_list_id: string;
  comic_id: string;
  added_at: string;
  comics: {
    id: string;
    title: string;
    cover_image_url?: string;
    author?: string;
    rating: number;
  };
}

export const useReadingLists = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: readingLists = [], isLoading } = useQuery({
    queryKey: ["readingLists", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("reading_lists")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ReadingList[];
    },
    enabled: !!user?.id,
  });

  const createReadingList = useMutation({
    mutationFn: async ({ name, description, isPublic }: { 
      name: string; 
      description?: string; 
      isPublic: boolean;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("reading_lists")
        .insert([{
          user_id: user.id,
          name,
          description,
          is_public: isPublic,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["readingLists", user?.id] });
      toast({ title: "Lista di lettura creata!" });
    },
  });

  const updateReadingList = useMutation({
    mutationFn: async ({ 
      listId, 
      name, 
      description, 
      isPublic 
    }: { 
      listId: string;
      name: string; 
      description?: string; 
      isPublic: boolean;
    }) => {
      const { data, error } = await supabase
        .from("reading_lists")
        .update({
          name,
          description,
          is_public: isPublic,
        })
        .eq("id", listId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["readingLists", user?.id] });
      toast({ title: "Lista aggiornata!" });
    },
  });

  const deleteReadingList = useMutation({
    mutationFn: async (listId: string) => {
      const { error } = await supabase
        .from("reading_lists")
        .delete()
        .eq("id", listId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["readingLists", user?.id] });
      toast({ title: "Lista eliminata" });
    },
  });

  const addComicToList = useMutation({
    mutationFn: async ({ listId, comicId }: { listId: string; comicId: string }) => {
      const { data, error } = await supabase
        .from("reading_list_comics")
        .insert([{
          reading_list_id: listId,
          comic_id: comicId,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({ title: "Fumetto aggiunto alla lista!" });
      queryClient.invalidateQueries({ queryKey: ["readingListComics"] });
    },
  });

  const removeComicFromList = useMutation({
    mutationFn: async ({ listId, comicId }: { listId: string; comicId: string }) => {
      const { error } = await supabase
        .from("reading_list_comics")
        .delete()
        .eq("reading_list_id", listId)
        .eq("comic_id", comicId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Fumetto rimosso dalla lista" });
      queryClient.invalidateQueries({ queryKey: ["readingListComics"] });
    },
  });

  return {
    readingLists,
    isLoading,
    createReadingList,
    updateReadingList,
    deleteReadingList,
    addComicToList,
    removeComicFromList,
  };
};

export const useReadingListComics = (listId?: string) => {
  const { data: comics = [], isLoading } = useQuery({
    queryKey: ["readingListComics", listId],
    queryFn: async () => {
      if (!listId) return [];

      const { data, error } = await supabase
        .from("reading_list_comics")
        .select(`
          *,
          comics:comic_id (
            id,
            title,
            cover_image_url,
            author,
            rating
          )
        `)
        .eq("reading_list_id", listId)
        .order("added_at", { ascending: false });

      if (error) throw error;
      return data as ReadingListComic[];
    },
    enabled: !!listId,
  });

  return { comics, isLoading };
};