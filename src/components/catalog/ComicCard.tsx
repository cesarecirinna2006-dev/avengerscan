import hero from "@/assets/hero-comics.jpg";
import { Link } from "react-router-dom";
import type { Comic } from "@/hooks/useComics";

interface ComicCardProps {
  id: string;
  title: string;
  chapter?: string;
  updated?: string;
  slug?: string;
  cover_image_url?: string | null;
}

// For backward compatibility with existing usage
interface LegacyComicCardProps {
  id: string;
  title: string;
  chapter: string;
  updated: string;
}

type AllComicCardProps = ComicCardProps | LegacyComicCardProps;

export default function ComicCard(props: AllComicCardProps) {
  const { id, title } = props;
  const slug = 'slug' in props ? props.slug : undefined;
  const cover_image_url = 'cover_image_url' in props ? props.cover_image_url : undefined;
  const chapter = 'chapter' in props ? props.chapter : undefined;
  const updated = 'updated' in props ? props.updated : undefined;
  
  const linkTo = slug ? `/title/${slug}` : `/title/${id}`;
  const coverImage = cover_image_url || hero;

  return (
    <article className="group rounded-lg border bg-card overflow-hidden hover-scale">
      <Link to={linkTo} className="block">
        <div className="aspect-[3/4] overflow-hidden">
          <img 
            src={coverImage} 
            alt={`Copertina del fumetto ${title}`} 
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" 
            loading="lazy" 
          />
        </div>
        <div className="p-3">
          <h3 className="text-sm font-semibold line-clamp-1">{title}</h3>
          {(chapter || updated) && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {chapter && `Cap. ${chapter}`}
              {chapter && updated && ' · '}
              {updated}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
