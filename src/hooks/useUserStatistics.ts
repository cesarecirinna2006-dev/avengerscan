import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface UserStatistics {
  id: string;
  user_id: string;
  total_chapters_read: number;
  total_reading_time: number;
  favorite_genres: string[];
  reading_streak: number;
  last_read_date?: string;
  created_at: string;
  updated_at: string;
}

export const useUserStatistics = () => {
  const { user } = useAuth();

  const { data: statistics, isLoading } = useQuery({
    queryKey: ["userStatistics", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("user_statistics")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as UserStatistics | null;
    },
    enabled: !!user?.id,
  });

  // Get additional statistics from reading history
  const { data: readingStats } = useQuery({
    queryKey: ["readingStats", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      // Get unique comics read
      const { data: uniqueComics, error: comicsError } = await supabase
        .from("reading_history")
        .select("comic_id")
        .eq("user_id", user.id);

      if (comicsError) throw comicsError;

      const uniqueComicIds = [...new Set(uniqueComics.map(item => item.comic_id))];

      // Get favorite genres from comics read
      const { data: comicsWithGenres, error: genresError } = await supabase
        .from("comics")
        .select(`
          id,
          comic_genres (
            genres (name)
          )
        `)
        .in("id", uniqueComicIds);

      if (genresError) throw genresError;

      // Count genres
      const genreCounts: Record<string, number> = {};
      comicsWithGenres.forEach(comic => {
        comic.comic_genres.forEach((cg: any) => {
          const genreName = cg.genres.name;
          genreCounts[genreName] = (genreCounts[genreName] || 0) + 1;
        });
      });

      // Get top 3 favorite genres
      const favoriteGenres = Object.entries(genreCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([genre]) => genre);

      return {
        uniqueComicsRead: uniqueComicIds.length,
        favoriteGenres,
      };
    },
    enabled: !!user?.id,
  });

  return {
    statistics,
    readingStats,
    isLoading,
    totalChaptersRead: statistics?.total_chapters_read || 0,
    totalReadingTime: statistics?.total_reading_time || 0,
    readingStreak: statistics?.reading_streak || 0,
    uniqueComicsRead: readingStats?.uniqueComicsRead || 0,
    favoriteGenres: readingStats?.favoriteGenres || [],
  };
};