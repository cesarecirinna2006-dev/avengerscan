import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Star, Eye, Clock } from "lucide-react";
import hero from "@/assets/hero-comics.jpg";
import { useComics } from "@/hooks/useComics";
import { useEffect } from "react";

export default function FeaturedSection() {
  const { comics, loading, error, fetchComics } = useComics();

  useEffect(() => {
    fetchComics({ featured: true, limit: 6 });
  }, []);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Serie in Evidenza</h2>
          <p className="text-muted-foreground">Caricamento...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Serie in Evidenza</h2>
          <p className="text-muted-foreground text-red-500">Errore nel caricamento: {error}</p>
        </div>
      </section>
    );
  }
  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Serie in Evidenza</h2>
        <p className="text-muted-foreground">Le migliori serie selezionate dal nostro team</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {comics.map((comic) => (
          <Card key={comic.id} className="group overflow-hidden hover:shadow-elevated transition-all duration-300 hover-scale">
            <div className="relative aspect-[3/2] overflow-hidden">
              <img 
                src={comic.cover_image_url || hero} 
                alt={comic.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              
              {/* Badges */}
              <div className="absolute top-3 left-3 flex gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-current" />
                  {comic.rating.toFixed(1)}
                </Badge>
              </div>
              
              {/* Stats overlay */}
              <div className="absolute top-3 right-3 flex flex-col gap-1">
                <div className="flex items-center gap-1 text-white text-xs bg-background/20 backdrop-blur-sm rounded px-2 py-1">
                  <Eye className="h-3 w-3" />
                  {comic.views.toLocaleString()}
                </div>
              </div>
            </div>
            
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <h3 className="font-bold text-lg leading-tight line-clamp-1">{comic.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{comic.description}</p>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Stato: {comic.status}</span>
              </div>
              
              <div className="flex flex-wrap gap-1">
                {comic.genres?.map((genre) => (
                  <Badge key={genre.id} variant="outline" className="text-xs">
                    {genre.name}
                  </Badge>
                ))}
              </div>
              
              <Button className="w-full" asChild>
                <Link to={`/title/${comic.slug}`}>
                  Leggi Ora
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}