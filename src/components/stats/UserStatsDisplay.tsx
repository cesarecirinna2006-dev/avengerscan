import { BarChart3, BookOpen, Clock, Flame, Trophy, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useUserStatistics } from "@/hooks/useUserStatistics";
import { useAuth } from "@/hooks/useAuth";

export default function UserStatsDisplay() {
  const { user } = useAuth();
  const { 
    statistics, 
    readingStats, 
    totalChaptersRead, 
    totalReadingTime, 
    readingStreak, 
    uniqueComicsRead, 
    favoriteGenres 
  } = useUserStatistics();

  if (!user) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold mb-2">Accesso richiesto</h3>
          <p className="text-muted-foreground">
            Effettua il login per vedere le tue statistiche di lettura
          </p>
        </CardContent>
      </Card>
    );
  }

  const formatReadingTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getStreakBadge = (streak: number) => {
    if (streak >= 30) return { label: "Leggenda", variant: "default" as const };
    if (streak >= 14) return { label: "Maestro", variant: "secondary" as const };
    if (streak >= 7) return { label: "Dedicato", variant: "outline" as const };
    return { label: "Principiante", variant: "outline" as const };
  };

  const streakBadge = getStreakBadge(readingStreak);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Le mie statistiche</h2>
        <p className="text-muted-foreground">
          Panoramica della tua attività di lettura
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="animate-fade-in">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capitoli letti</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalChaptersRead}</div>
            <p className="text-xs text-muted-foreground">
              Totale di sempre
            </p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: "100ms" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fumetti unici</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueComicsRead}</div>
            <p className="text-xs text-muted-foreground">
              Serie diverse lette
            </p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: "200ms" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo di lettura</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatReadingTime(totalReadingTime)}</div>
            <p className="text-xs text-muted-foreground">
              Tempo totale
            </p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: "300ms" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Serie di lettura</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">{readingStreak}</div>
              <Badge variant={streakBadge.variant}>{streakBadge.label}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Giorni consecutivi
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Favorite Genres */}
      <Card className="animate-fade-in" style={{ animationDelay: "400ms" }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Generi preferiti
          </CardTitle>
        </CardHeader>
        <CardContent>
          {favoriteGenres.length > 0 ? (
            <div className="space-y-3">
              {favoriteGenres.map((genre, index) => (
                <div key={genre} className="flex items-center justify-between">
                  <span className="font-medium">#{index + 1} {genre}</span>
                  <Progress 
                    value={((favoriteGenres.length - index) / favoriteGenres.length) * 100} 
                    className="w-24" 
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <p>Inizia a leggere per scoprire i tuoi generi preferiti!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reading Goals */}
      <Card className="animate-fade-in" style={{ animationDelay: "500ms" }}>
        <CardHeader>
          <CardTitle>Obiettivi di lettura</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Capitoli questo mese</span>
              <span>{Math.min(totalChaptersRead, 50)}/50</span>
            </div>
            <Progress value={(Math.min(totalChaptersRead, 50) / 50) * 100} />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Serie di lettura</span>
              <span>{Math.min(readingStreak, 30)}/30 giorni</span>
            </div>
            <Progress value={(Math.min(readingStreak, 30) / 30) * 100} />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Fumetti unici</span>
              <span>{Math.min(uniqueComicsRead, 20)}/20</span>
            </div>
            <Progress value={(Math.min(uniqueComicsRead, 20) / 20) * 100} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}