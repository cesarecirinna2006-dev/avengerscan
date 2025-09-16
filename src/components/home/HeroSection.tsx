import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Search, BookOpen, TrendingUp } from "lucide-react";
import hero from "@/assets/hero-comics.jpg";

export default function HeroSection() {
  return (
    <section className="relative bg-hero min-h-[60vh] flex items-center overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}} />
      </div>
      
      <div className="container mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                Scopri il mondo di{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  manga e manhua
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Manga e manhua in italiano, sempre aggiornati. 
                Leggi gratis le tue serie preferite.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="shadow-elevated hover:shadow-glow" asChild>
                <Link to="/catalog">
                  <Search className="mr-2 h-5 w-5" />
                  Esplora Catalogo
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="hover-scale">
                <TrendingUp className="mr-2 h-5 w-5" />
                Tendenze
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">1000+</div>
                <div className="text-sm text-muted-foreground">Pages</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">100+</div>
                <div className="text-sm text-muted-foreground">Capitoli</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">Weekly</div>
                <div className="text-sm text-muted-foreground">Updates</div>
              </div>
            </div>
          </div>
          
          {/* Right content - Featured image */}
          <div className="relative">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300" />
              <img 
                src={hero} 
                alt="Featured manga cover" 
                className="relative rounded-2xl shadow-elevated hover:shadow-glow transition-all duration-300 hover-scale w-full max-w-md mx-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="text-lg font-semibold text-white mb-2">Serie in Evidenza</h3>
                <p className="text-sm text-white/80">Ultima serie aggiunta al catalogo</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}