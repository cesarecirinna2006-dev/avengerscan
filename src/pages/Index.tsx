import SiteHeader from "@/components/layout/SiteHeader";
import ComicCard from "@/components/catalog/ComicCard";
import HeroSection from "@/components/home/HeroSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { TrendingUp, Clock, Star, Calendar } from "lucide-react";
import { useComics } from "@/hooks/useComics";

const Index = () => {
  const { comics, loading, fetchComics } = useComics();
  useEffect(() => {
    document.title = "Avengerscan — Leggi manga e manhua online";
    fetchComics({ limit: 12 });
  }, []);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      
      {/* Hero Section */}
      <HeroSection />
      
      <main className="container mx-auto py-8 space-y-12">
        <h1 className="sr-only">Avengerscan — Home</h1>

        {/* Featured Section */}
        <FeaturedSection />

        {/* Latest Updates */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Ultimi Aggiornamenti</h2>
            </div>
            <Button variant="outline" asChild>
              <Link to="/catalog">Vedi tutti</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 animate-fade-in">
            {loading ? (
              <div className="col-span-full text-center py-8">
                <p className="text-muted-foreground">Caricamento fumetti...</p>
              </div>
            ) : (
              comics.slice(0, 8).map((comic) => (
                <ComicCard 
                  key={comic.id} 
                  id={comic.id}
                  title={comic.title}
                  slug={comic.slug}
                  cover_image_url={comic.cover_image_url}
                />
              ))
            )}
          </div>
        </section>

        {/* Trending */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Tendenze</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {comics.slice(0, 4).map((comic) => (
              <ComicCard 
                key={`trend-${comic.id}`} 
                id={comic.id}
                title={comic.title}
                slug={comic.slug}
                cover_image_url={comic.cover_image_url}
              />
            ))}
          </div>
        </section>

        {/* Popular */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <Star className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Più Popolari</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {comics.slice(0, 6).map((comic) => (
              <ComicCard 
                key={`popular-${comic.id}`} 
                id={comic.id}
                title={comic.title}
                slug={comic.slug}
                cover_image_url={comic.cover_image_url}
              />
            ))}
          </div>
        </section>

        {/* New Releases */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <Calendar className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Nuove Uscite</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {comics.slice().reverse().slice(0, 6).map((comic) => (
              <ComicCard 
                key={`new-${comic.id}`} 
                id={comic.id}
                title={comic.title}
                slug={comic.slug}
                cover_image_url={comic.cover_image_url}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-card border-t mt-16">
        <div className="container mx-auto py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Avengerscan</h3>
              <p className="text-muted-foreground text-sm">
                La piattaforma definitiva per leggere manga e manhua online in italiano.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Esplora</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/catalog" className="story-link">Catalogo</Link></li>
                <li><a href="#" className="story-link">Nuove Uscite</a></li>
                <li><a href="#" className="story-link">Popolari</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Generi</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="story-link">Azione</a></li>
                <li><a href="#" className="story-link">Avventura</a></li>
                <li><a href="#" className="story-link">Commedia</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Supporto</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="story-link">FAQ</a></li>
                <li><a href="#" className="story-link">Contatti</a></li>
                <li><a href="#" className="story-link">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Avengerscan · Tutti i diritti riservati
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
