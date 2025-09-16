import SiteHeader from "@/components/layout/SiteHeader";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useComics, type Chapter } from "@/hooks/useComics";
import { useReaderSettings } from "@/hooks/useReaderSettings";
import { useReadingHistory } from "@/hooks/useReadingHistory";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ReaderModeSelector from "@/components/reader/ReaderModeSelector";
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowRight, Home } from "lucide-react";

// Function to convert Google Drive URLs to direct image URLs
const convertGoogleDriveUrl = (url: string): string => {
  try {
    if (!url) return url;
    
    console.log('Original URL:', url);

    // Standard file/d/ID formats (including /view variants)
    const dMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (dMatch) {
      const id = dMatch[1];
      // Use thumbnail format with maximum resolution - highest quality possible
      const converted = `https://drive.google.com/thumbnail?id=${id}&sz=w4000`;
      console.log('Converted to maximum quality thumbnail format:', converted);
      return converted;
    }

    // Normalize already-direct UC links to googleusercontent
    if (/drive\.google\.com\/uc/.test(url)) {
      const id = new URL(url).searchParams.get('id');
      const converted = id ? `https://lh3.googleusercontent.com/d/${id}` : url;
      console.log('UC format converted to googleusercontent:', converted);
      return converted;
    }

    // Older open?id=ID format
    const openMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
    if (openMatch) {
      const converted = `https://lh3.googleusercontent.com/d/${openMatch[1]}`;
      console.log('Open format converted to googleusercontent:', converted);
      return converted;
    }

    // Generic id param anywhere
    try {
      const u = new URL(url);
      const idParam = u.searchParams.get('id');
      if (idParam) {
        const converted = `https://lh3.googleusercontent.com/d/${idParam}`;
        console.log('Generic ID converted to googleusercontent:', converted);
        return converted;
      }
    } catch {}

    console.log('No conversion applied, returning original:', url);
    return url;
  } catch (error) {
    console.log('Error in URL conversion:', error);
    return url;
  }
};

export default function ChapterPage() {
  const { slug, chapterNumber } = useParams();
  const navigate = useNavigate();
  const { getChapterByNumber, getComicBySlug } = useComics();
  const { readerMode, updateReaderMode, loading: settingsLoading } = useReaderSettings();
  const { markAsRead } = useReadingHistory();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [comic, setComic] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadChapter = async () => {
      if (!slug || !chapterNumber) {
        setError("Parametri non validi");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Load both chapter and comic data
        const [chapterData, comicData] = await Promise.all([
          getChapterByNumber(slug, Number(chapterNumber)),
          getComicBySlug(slug)
        ]);
        
        if (!chapterData) {
          setError("Capitolo non trovato");
          setLoading(false);
          return;
        }

        if (!comicData) {
          setError("Fumetto non trovato");
          setLoading(false);
          return;
        }

        setChapter(chapterData);
        setComic(comicData);
        document.title = `${comicData.title} - Capitolo ${chapterData.chapter_number}${chapterData.title ? `: ${chapterData.title}` : ''} — Avengerscan`;
        
        // Segna automaticamente come letto
        if (chapterData && comicData) {
          markAsRead(comicData.id, chapterData.id, 1.0);
        }
      } catch (err) {
        console.error("Error loading chapter:", err);
        setError("Errore nel caricamento del capitolo");
      } finally {
        setLoading(false);
      }
    };

    loadChapter();
  }, [slug, chapterNumber]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (readerMode === 'horizontal') {
        if (e.key === 'ArrowRight' || e.key === ' ') {
          e.preventDefault();
          nextPage();
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevPage();
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [readerMode, currentPage, chapter]);

  const nextPage = () => {
    if (chapter && chapter.chapter_pages && currentPage < chapter.chapter_pages.length) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const goToPage = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const nextChapter = () => {
    if (comic && chapter) {
      const nextChapterNumber = chapter.chapter_number + 1;
      const nextChapterExists = comic.chapters?.some((ch: any) => ch.chapter_number === nextChapterNumber);
      if (nextChapterExists) {
        navigate(`/title/${slug}/chapter/${nextChapterNumber}`);
      }
    }
  };

  const prevChapter = () => {
    if (comic && chapter && chapter.chapter_number > 1) {
      const prevChapterNumber = chapter.chapter_number - 1;
      navigate(`/title/${slug}/chapter/${prevChapterNumber}`);
    }
  };

  if (loading) {
    return (
      <div>
        <SiteHeader />
        <main className="container mx-auto py-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Caricamento capitolo...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !chapter || !comic) {
    return (
      <div>
        <SiteHeader />
        <main className="container mx-auto py-6">
          <div className="text-center py-12">
            <p className="text-red-500">{error || "Capitolo non trovato"}</p>
            <Button asChild className="mt-4">
              <Link to={`/title/${slug}`}>Torna al Fumetto</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const currentPageData = chapter.chapter_pages?.[currentPage - 1];
  const totalPages = chapter.chapter_pages?.length || 0;

  // Debug logging
  console.log('Chapter data:', chapter);
  console.log('Chapter pages:', chapter.chapter_pages);
  console.log('Total pages:', totalPages);
  console.log('Current page data:', currentPageData);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      
      {/* Navigation Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-16 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/" className="flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Home
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to={`/title/${slug}`} className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  {comic.title}
                </Link>
              </Button>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">
                Capitolo {chapter.chapter_number}
                {chapter.title && `: ${chapter.title}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto py-6">
        {totalPages > 0 ? (
          <div className="space-y-6">
            {/* Reader Mode Selector */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {readerMode === 'horizontal' && (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={prevPage} 
                      disabled={currentPage === 1}
                      className="flex items-center gap-2"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Precedente
                    </Button>
                    
                    <span className="text-sm text-muted-foreground">
                      Pagina {currentPage} di {totalPages}
                    </span>
                    
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={nextPage} 
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-2"
                    >
                      Successiva
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
                
                {readerMode === 'vertical' && (
                  <span className="text-sm text-muted-foreground">
                    Tutte le pagine ({totalPages} pagine)
                  </span>
                )}
              </div>
              
              <ReaderModeSelector 
                currentMode={readerMode}
                onModeChange={updateReaderMode}
              />
            </div>

            {/* Horizontal Mode - Single Page */}
            {readerMode === 'horizontal' && currentPageData && (
              <Card className="mx-auto max-w-4xl">
                <CardContent className="p-0">
                  <img 
                    src={convertGoogleDriveUrl((currentPageData.image_url || '').trim())}
                    alt={`Pagina ${currentPage} del capitolo ${chapter.chapter_number}`}
                    className="w-full h-auto rounded-lg cursor-pointer"
                    onClick={nextPage}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === ' ') nextPage();
                      if (e.key === 'ArrowLeft') prevPage();
                    }}
                    tabIndex={0}
                    referrerPolicy="no-referrer"
                  />
                </CardContent>
              </Card>
            )}

            {/* Vertical Mode - All Pages */}
            {readerMode === 'vertical' && (
              <div className="space-y-4 max-w-4xl mx-auto">
                {chapter.chapter_pages?.map((page, index) => (
                  <div key={page.id} className="relative">
                    <div className="absolute -left-12 top-4 text-sm text-muted-foreground font-medium">
                      {index + 1}
                    </div>
                    <Card>
                      <CardContent className="p-0">
                        <img 
                          src={convertGoogleDriveUrl((page.image_url || '').trim())}
                          alt={`Pagina ${index + 1} del capitolo ${chapter.chapter_number}`}
                          className="w-full h-auto rounded-lg"
                          loading={index > 2 ? 'lazy' : 'eager'}
                          referrerPolicy="no-referrer"
                        />
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            )}

            {/* Page Thumbnails - Only for Horizontal Mode */}
            {readerMode === 'horizontal' && totalPages > 1 && (
              <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
                {chapter.chapter_pages?.map((page, index) => (
                  <button
                    key={page.id}
                    onClick={() => goToPage(index + 1)}
                    className={`relative overflow-hidden rounded border-2 transition-all ${
                      currentPage === index + 1 
                        ? 'border-primary shadow-lg scale-105' 
                        : 'border-muted hover:border-muted-foreground'
                    }`}
                  >
                    <img 
                      src={convertGoogleDriveUrl((page.image_url || '').trim())}
                      alt={`Pagina ${index + 1}`}
                      className="w-16 h-20 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs py-1 text-center">
                      {index + 1}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Chapter Navigation */}
            <div className="flex items-center justify-between pt-6">
              <Button 
                variant="outline" 
                onClick={prevChapter} 
                disabled={chapter.chapter_number <= 1}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Capitolo Precedente
              </Button>
              
              <Button 
                variant="outline" 
                onClick={nextChapter} 
                disabled={!comic.chapters?.some((ch: any) => ch.chapter_number === chapter.chapter_number + 1)}
                className="flex items-center gap-2"
              >
                Capitolo Successivo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nessuna pagina disponibile per questo capitolo</p>
            <Button asChild className="mt-4">
              <Link to={`/title/${slug}`}>Torna al Fumetto</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}