import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

export interface Review {
  id: string;
  user_id: string;
  comic_id: string;
  rating: number;
  review_text?: string;
  is_spoiler: boolean;
  created_at: string;
  updated_at: string;
}

export const useReviews = (comicId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["reviews", comicId],
    queryFn: async () => {
      const query = supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (comicId) {
        query.eq("comic_id", comicId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Review[];
    },
    enabled: !!comicId,
  });

  const { data: userReview } = useQuery({
    queryKey: ["userReview", comicId, user?.id],
    queryFn: async () => {
      if (!user?.id || !comicId) return null;
      
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("comic_id", comicId)
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data as Review | null;
    },
    enabled: !!user?.id && !!comicId,
  });

  const addReview = useMutation({
    mutationFn: async ({ rating, reviewText, isSpoiler }: { 
      rating: number; 
      reviewText?: string; 
      isSpoiler: boolean;
    }) => {
      if (!user?.id || !comicId) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("reviews")
        .insert([{
          user_id: user.id,
          comic_id: comicId,
          rating,
          review_text: reviewText,
          is_spoiler: isSpoiler,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", comicId] });
      queryClient.invalidateQueries({ queryKey: ["userReview", comicId, user?.id] });
      toast({ title: "Recensione aggiunta con successo!" });
    },
    onError: () => {
      toast({ title: "Errore nell'aggiungere la recensione", variant: "destructive" });
    },
  });

  const updateReview = useMutation({
    mutationFn: async ({ 
      reviewId, 
      rating, 
      reviewText, 
      isSpoiler 
    }: { 
      reviewId: string;
      rating: number; 
      reviewText?: string; 
      isSpoiler: boolean;
    }) => {
      const { data, error } = await supabase
        .from("reviews")
        .update({
          rating,
          review_text: reviewText,
          is_spoiler: isSpoiler,
        })
        .eq("id", reviewId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", comicId] });
      queryClient.invalidateQueries({ queryKey: ["userReview", comicId, user?.id] });
      toast({ title: "Recensione aggiornata!" });
    },
  });

  const deleteReview = useMutation({
    mutationFn: async (reviewId: string) => {
      const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", reviewId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", comicId] });
      queryClient.invalidateQueries({ queryKey: ["userReview", comicId, user?.id] });
      toast({ title: "Recensione eliminata" });
    },
  });

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  return {
    reviews,
    userReview,
    isLoading,
    averageRating,
    totalReviews: reviews.length,
    addReview,
    updateReview,
    deleteReview,
  };
};