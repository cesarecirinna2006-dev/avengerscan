import SiteHeader from "@/components/layout/SiteHeader";
import ComicCard from "@/components/catalog/ComicCard";
import { CustomBreadcrumb } from "@/components/ui/custom-breadcrumb";
import { SearchFilters } from "@/components/ui/search-filters";
import { useEffect, useState, useMemo } from "react";
import { useComics } from "@/hooks/useComics";
import { useSearchParams } from "react-router-dom";

export default function Catalog() {
  const { comics, loading, error, fetchComics } = useComics();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [filters, setFilters] = useState({
    query: searchParams.get('q') || '',
    status: searchParams.get('status') || '',
    sortBy: searchParams.get('sort') || ''
  });

  const breadcrumbItems = [
    { title: 'Catalogo' }
  ];

  // Filter and sort comics based on current filters
  const filteredComics = useMemo(() => {
    let result = [...comics];

    // Filter by query
    if (filters.query) {
      const query = filters.query.toLowerCase();
      result = result.filter(comic => 
        comic.title.toLowerCase().includes(query) ||
        comic.author?.toLowerCase().includes(query)
      );
    }

    // Filter by status
    if (filters.status) {
      result = result.filter(comic => comic.status === filters.status);
    }

    // Sort comics
    switch (filters.sortBy) {
      case 'title':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'title_desc':
        result.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'views':
        result.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case 'recent':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      default:
        // Keep original order (relevance)
        break;
    }

    return result;
  }, [comics, filters]);

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    if (newFilters.query) params.set('q', newFilters.query);
    if (newFilters.status) params.set('status', newFilters.status);
    if (newFilters.sortBy) params.set('sort', newFilters.sortBy);
    setSearchParams(params);
  };

  useEffect(() => {
    document.title = "Catalogo — Avengerscan";
    fetchComics();
  }, []);

  const resultCount = filteredComics.length;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <CustomBreadcrumb items={breadcrumbItems} />
          
          {/* Header */}
          <div className="space-y-4">
            <div>
              <h1 className="text-3xl font-bold">Catalogo Fumetti</h1>
              <p className="text-muted-foreground">
                Scopri tutti i fumetti disponibili
                {resultCount > 0 && ` (${resultCount} ${resultCount === 1 ? 'risultato' : 'risultati'})`}
              </p>
            </div>
            
            {/* Search and Filters */}
            <SearchFilters 
              filters={filters}
              onFiltersChange={handleFiltersChange}
              className="max-w-2xl"
            />
          </div>

          {/* Content */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="space-y-3 animate-pulse">
                  <div className="aspect-[3/4] bg-muted rounded-lg" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12 animate-fade-in">
              <p className="text-destructive mb-4">Errore nel caricamento: {error}</p>
              <button 
                onClick={() => fetchComics()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Riprova
              </button>
            </div>
          ) : filteredComics.length === 0 ? (
            <div className="text-center py-12 animate-fade-in">
              <p className="text-muted-foreground mb-4">
                {filters.query || filters.status ? 
                  'Nessun fumetto trovato con i filtri selezionati' : 
                  'Nessun fumetto disponibile'
                }
              </p>
              {(filters.query || filters.status || filters.sortBy) && (
                <button 
                  onClick={() => handleFiltersChange({ query: '', status: '', sortBy: '' })}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors"
                >
                  Cancella filtri
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 animate-fade-in">
              {filteredComics.map((comic, index) => (
                <div 
                  key={comic.id}
                  className="animate-fade-in hover-scale"
                  style={{ animationDelay: `${Math.min(index * 50, 500)}ms` }}
                >
                  <ComicCard 
                    id={comic.id}
                    title={comic.title}
                    slug={comic.slug}
                    cover_image_url={comic.cover_image_url}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
