import SiteHeader from "@/components/layout/SiteHeader";
import hero from "@/assets/hero-comics.jpg";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useComics } from "@/hooks/useComics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Star, Eye, Clock, User, Palette, BookOpen, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import type { Comic } from "@/hooks/useComics";
import FavoriteButton from "@/components/user/FavoriteButton";
import CommentSection from "@/components/user/CommentSection";
import { useReadingHistory } from "@/hooks/useReadingHistory";
import { useAuth } from "@/hooks/useAuth";

export default function Title() {
  const { id } = useParams(); // This is actually the slug
  const { getComicBySlug, incrementViews } = useComics();
  const { getLastReadChapter, getReadingProgress } = useReadingHistory();
  const { user } = useAuth();
  const [comic, setComic] = useState<Comic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadComic = async () => {
      if (!id) {
        setError("ID fumetto non specificato");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        const comicData = await getComicBySlug(id);
        
        if (!comicData) {
          setError("Fumetto non trovato");
          setLoading(false);
          return;
        }

        setComic(comicData);
        document.title = `${comicData.title} — Avengerscan`;
        
        // Increment views only once when comic is loaded
        if (comicData.id) {
          incrementViews(comicData.id);
        }
      } catch (err) {
        console.error("Error loading comic:", err);
        setError("Errore nel caricamento del fumetto");
      } finally {
        setLoading(false);
      }
    };

    loadComic();
  }, [id]); // Only depend on id, not on the functions

  if (loading) {
    return (
      <div>
        <SiteHeader />
        <main className="container mx-auto py-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Caricamento fumetto...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !comic) {
    return (
      <div>
        <SiteHeader />
        <main className="container mx-auto py-6">
          <div className="text-center py-12">
            <p className="text-red-500">{error || "Fumetto non trovato"}</p>
            <Button asChild className="mt-4">
              <Link to="/catalog">Torna al Catalogo</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // Ottieni informazioni sulla cronologia di lettura per questo fumetto
  const publishedChapters = comic.chapters?.filter(ch => ch.is_published) || [];
  const lastReadChapter = user ? getLastReadChapter(comic.id) : null;
  const readChaptersCount = user ? getReadingProgress(comic.id) : 0;

  return (
    <div>
      <SiteHeader />
      <main className="container mx-auto py-6 space-y-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Cover Image */}
          <aside className="col-span-12 md:col-span-4 lg:col-span-3">
            <div className="sticky top-6">
              <img 
                src={comic.cover_image_url || hero} 
                alt={`Copertina di ${comic.title}`} 
                className="w-full rounded-lg border shadow-elevated"
              />
              
              {/* Action Buttons */}
              <div className="mt-4 space-y-2">
                {lastReadChapter ? (
                  <Button className="w-full" size="lg" asChild>
                    <Link to={`/title/${comic.slug}/chapter/${lastReadChapter.chapter?.chapter_number}`}>
                      <BookOpen className="mr-2 h-4 w-4" />
                      Continua Lettura (Cap. {lastReadChapter.chapter?.chapter_number})
                    </Link>
                  </Button>
                ) : publishedChapters.length > 0 ? (
                  <Button className="w-full" size="lg" asChild>
                    <Link to={`/title/${comic.slug}/chapter/${publishedChapters[0].chapter_number}`}>
                      <BookOpen className="mr-2 h-4 w-4" />
                      Inizia a Leggere
                    </Link>
                  </Button>
                ) : (
                  <Button className="w-full" size="lg" disabled>
                    <BookOpen className="mr-2 h-4 w-4" />
                    Nessun Capitolo Disponibile
                  </Button>
                )}
                
                <FavoriteButton 
                  comicId={comic.id} 
                  variant="outline" 
                  className="w-full" 
                  size="lg"
                />
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <section className="col-span-12 md:col-span-8 lg:col-span-9 space-y-6">
            {/* Title and Metadata */}
            <div className="space-y-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold leading-tight">{comic.title}</h1>
                {comic.author && (
                  <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>di {comic.author}</span>
                    {comic.artist && comic.artist !== comic.author && (
                      <>
                        <Separator orientation="vertical" className="h-4" />
                        <Palette className="h-4 w-4" />
                        <span>Artista: {comic.artist}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-4">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-current" />
                  {comic.rating.toFixed(1)}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {comic.views.toLocaleString()} visualizzazioni
                </Badge>
                <Badge 
                  variant={comic.status === 'completed' ? 'default' : 'secondary'}
                  className="flex items-center gap-1"
                >
                  <Clock className="h-3 w-3" />
                  {comic.status === 'ongoing' ? 'In Corso' : 
                   comic.status === 'completed' ? 'Completato' : 
                   comic.status === 'hiatus' ? 'In Pausa' : 'Annullato'}
                </Badge>
                
                {/* Cronologia di lettura per utenti loggati */}
                {user && readChaptersCount > 0 && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    {readChaptersCount} di {publishedChapters.length} capitoli letti
                  </Badge>
                )}
              </div>

              {/* Genres */}
              {comic.genres && comic.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {comic.genres.map((genre) => (
                    <Badge key={genre.id} variant="outline">
                      {genre.name}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Description */}
              {comic.description && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Descrizione</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{comic.description}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Chapters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Capitoli ({comic.chapters?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {comic.chapters && comic.chapters.length > 0 ? (
                  <div className="divide-y">
                    {comic.chapters
                      .sort((a, b) => b.chapter_number - a.chapter_number)
                      .map((chapter) => (
                      <div 
                        key={chapter.id} 
                        className="px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="font-medium">
                            Capitolo {chapter.chapter_number}
                            {chapter.title && `: ${chapter.title}`}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(chapter.created_at).toLocaleDateString('it-IT')}
                            </span>
                            {chapter.pages && chapter.pages > 0 && (
                              <span>{chapter.pages} pagine</span>
                            )}
                          </div>
                        </div>
                        <Button size="sm" asChild>
                          <Link to={`/title/${comic.slug}/chapter/${chapter.chapter_number}`}>
                            Leggi
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-6 py-8 text-center text-muted-foreground">
                    Nessun capitolo disponibile al momento
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Sezione Commenti */}
            <CommentSection 
              comicId={comic.id} 
              comicTitle={comic.title} 
            />
          </section>
        </div>
      </main>
    </div>
  );
}
