import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Clock } from 'lucide-react';
import { ReadingHistoryItem } from '@/hooks/useReadingHistory';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

interface ReadingHistoryCardProps {
  item: ReadingHistoryItem;
}

export default function ReadingHistoryCard({ item }: ReadingHistoryCardProps) {
  const { comic, chapter } = item;
  
  if (!comic || !chapter) return null;

  const progressPercentage = Math.round(item.progress * 100);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Cover image */}
          <div className="flex-shrink-0">
            {comic.cover_image_url ? (
              <img
                src={comic.cover_image_url}
                alt={comic.title}
                className="w-16 h-20 object-cover rounded"
              />
            ) : (
              <div className="w-16 h-20 bg-muted rounded flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 space-y-2">
            <div>
              <h4 className="font-semibold text-sm line-clamp-1">{comic.title}</h4>
              <p className="text-sm text-muted-foreground">
                Capitolo {chapter.chapter_number}
                {chapter.title && `: ${chapter.title}`}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                Letto {formatDistanceToNow(new Date(item.last_read_at), { 
                  addSuffix: true, 
                  locale: it 
                })}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant={progressPercentage === 100 ? 'default' : 'secondary'}>
                  {progressPercentage === 100 ? 'Completato' : `${progressPercentage}%`}
                </Badge>
              </div>

              <Button asChild size="sm" variant="outline">
                <Link to={`/title/${comic.slug}/chapter/${chapter.chapter_number}`}>
                  {progressPercentage === 100 ? 'Rileggi' : 'Continua'}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}