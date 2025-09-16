import { useQuery } from "@tanstack/react-query";
import { Star, TrendingUp, Users, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import ComicCard from "@/components/catalog/ComicCard";

interface RecommendationsSectionProps {
  currentComicId?: string;
}

export default function RecommendationsSection({ currentComicId }: RecommendationsSectionProps) {
  const { user } = useAuth();

  // Get similar comics based on genres
  const { data: similarComics = [] } = useQuery({
    queryKey: ["similarComics", currentComicId],
    queryFn: async () => {
      if (!currentComicId) return [];

      // Get current comic's genres
      const { data: currentComicGenres } = await supabase
        .from("comic_genres")
        .select("genre_id")
        .eq("comic_id", currentComicId);

      if (!currentComicGenres?.length) return [];

      const genreIds = currentComicGenres.map(cg => cg.genre_id);

      // Find comics with similar genres
      const { data: similarComicsData, error } = await supabase
        .from("comics")
        .select(`
          *,
          comic_genres!inner (
            genres (name)
          )
        `)
        .neq("id", currentComicId)
        .in("comic_genres.genre_id", genreIds)
        .order("rating", { ascending: false })
        .limit(6);

      if (error) throw error;
      return similarComicsData || [];
    },
    enabled: !!currentComicId,
  });

  // Get trending comics (most viewed this week)
  const { data: trendingComics = [] } = useQuery({
    queryKey: ["trendingComics"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comics")
        .select("*")
        .order("views", { ascending: false })
        .limit(8);

      if (error) throw error;
      return data || [];
    },
  });

  // Get highly rated comics
  const { data: topRatedComics = [] } = useQuery({
    queryKey: ["topRatedComics"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comics")
        .select("*")
        .order("rating", { ascending: false })
        .limit(8);

      if (error) throw error;
      return data || [];
    },
  });

  // Get personalized recommendations for logged-in users
  const { data: personalizedComics = [] } = useQuery({
    queryKey: ["personalizedRecommendations", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Get user's favorite genres from their reading history
      const { data: readingHistory } = await supabase
        .from("reading_history")
        .select(`
          comics (
            comic_genres (
              genres (name)
            )
          )
        `)
        .eq("user_id", user.id)
        .limit(50);

      if (!readingHistory?.length) return [];

      // Count genre preferences
      const genrePreferences: Record<string, number> = {};
      readingHistory.forEach(item => {
        item.comics.comic_genres.forEach((cg: any) => {
          const genreName = cg.genres.name;
          genrePreferences[genreName] = (genrePreferences[genreName] || 0) + 1;
        });
      });

      // Get top 3 preferred genres
      const topGenres = Object.entries(genrePreferences)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([genre]) => genre);

      if (!topGenres.length) return [];

      // Find highly rated comics in preferred genres
      const { data: recommendations, error } = await supabase
        .from("comics")
        .select(`
          *,
          comic_genres!inner (
            genres!inner (name)
          )
        `)
        .in("comic_genres.genres.name", topGenres)
        .gte("rating", 4.0)
        .order("rating", { ascending: false })
        .limit(6);

      if (error) throw error;
      return recommendations || [];
    },
    enabled: !!user?.id,
  });

  return (
    <div className="space-y-8">
      {/* Personalized Recommendations */}
      {user && personalizedComics.length > 0 && (
        <section className="animate-fade-in">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Consigliati per te</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {personalizedComics.slice(0, 6).map((comic) => (
              <ComicCard 
                key={comic.id} 
                id={comic.id}
                title={comic.title}
                slug={comic.slug}
                cover_image_url={comic.cover_image_url}
              />
            ))}
          </div>
        </section>
      )}

      {/* Similar Comics */}
      {currentComicId && similarComics.length > 0 && (
        <section className="animate-fade-in">
          <div className="flex items-center gap-2 mb-6">
            <Users className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Fumetti simili</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {similarComics.slice(0, 6).map((comic) => (
              <ComicCard 
                key={comic.id} 
                id={comic.id}
                title={comic.title}
                slug={comic.slug}
                cover_image_url={comic.cover_image_url}
              />
            ))}
          </div>
        </section>
      )}

      {/* Trending Comics */}
      <section className="animate-fade-in" style={{ animationDelay: "100ms" }}>
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold">Trending questa settimana</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {trendingComics.slice(0, 8).map((comic, index) => (
            <Card key={comic.id} className="hover-scale">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Badge className="text-xs font-bold">#{index + 1}</Badge>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{comic.title}</h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      {comic.rating.toFixed(1)}
                      <span className="mx-1">•</span>
                      {comic.views} views
                    </div>
                  </div>
                  <Button asChild size="sm">
                    <Link to={`/title/${comic.id}`}>Leggi</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Top Rated Comics */}
      <section className="animate-fade-in" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center gap-2 mb-6">
          <Star className="h-6 w-6 text-primary fill-primary" />
          <h2 className="text-2xl font-bold">Più votati</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {topRatedComics.slice(0, 8).map((comic, index) => (
            <Card key={comic.id} className="hover-scale">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="text-xs">
                    {comic.rating.toFixed(1)} ★
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{comic.title}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {comic.author}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/title/${comic.id}`}>Info</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}