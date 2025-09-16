import { Link, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Upload, User, LogOut, Heart, Clock, BookOpen, BarChart3, Bookmark, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/hooks/useAuth";

export default function SiteHeader() {
  const navigate = useNavigate();
  const { user, loading, isAdmin, signOut } = useAuth();

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const q = String(data.get("q") || "").trim();
    if (q) navigate(`/catalog?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b">
      <div className="container mx-auto h-14 flex items-center gap-3">
        <Link to="/" className="font-semibold tracking-tight story-link">Avengerscan</Link>
        <nav className="hidden md:flex items-center gap-4 ml-4">
          <Link to="/catalog" className="text-sm text-muted-foreground hover:text-foreground">Esplora</Link>
          <Link to="/discover" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Scopri
          </Link>
          {user && (
            <>
              <Link to="/favorites" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                <Heart className="h-3 w-3" />
                Preferiti
              </Link>
              <Link to="/history" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Cronologia
              </Link>
              <Link to="/reading-lists" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                <BookOpen className="h-3 w-3" />
                Liste
              </Link>
              <Link to="/bookmarks" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                <Bookmark className="h-3 w-3" />
                Segnalibri
              </Link>
              <Link to="/stats" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                <BarChart3 className="h-3 w-3" />
                Statistiche
              </Link>
            </>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3 w-full md:w-auto">
          <form onSubmit={onSearch} className="hidden md:flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input name="q" placeholder="Cerca manga..." className="pl-8 w-72" />
            </div>
            <Button type="submit" variant="secondary" size="sm">Cerca</Button>
          </form>
          
          {user && isAdmin && (
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-2"
              onClick={() => {
                console.log('Admin button clicked, navigating to /admin');
                navigate('/admin');
              }}
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Button>
          )}
          
          <ThemeToggle />
          
          <Button variant="hero" size="sm" asChild>
            <Link to="/catalog">Esplora</Link>
          </Button>
          
          {loading ? (
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          ) : user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span className="text-sm font-medium">{user.email?.split('@')[0]}</span>
                {isAdmin && (
                  <Badge variant="secondary" className="text-xs">Admin</Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to="/auth">Accedi</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
