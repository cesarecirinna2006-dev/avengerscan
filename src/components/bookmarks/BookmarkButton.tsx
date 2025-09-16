import { useState } from "react";
import { Bookmark, BookmarkPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useAuth } from "@/hooks/useAuth";

interface BookmarkButtonProps {
  comicId: string;
  chapterId: string;
  currentPage: number;
}

export default function BookmarkButton({ comicId, chapterId, currentPage }: BookmarkButtonProps) {
  const { user } = useAuth();
  const { bookmarks, addBookmark } = useBookmarks(comicId);
  
  const [isOpen, setIsOpen] = useState(false);
  const [note, setNote] = useState("");

  const existingBookmark = bookmarks.find(
    b => b.comic_id === comicId && b.chapter_id === chapterId
  );

  const handleAddBookmark = async () => {
    if (!user) return;

    await addBookmark.mutateAsync({
      comicId,
      chapterId,
      pageNumber: currentPage,
      note: note.trim() || undefined,
    });

    setNote("");
    setIsOpen(false);
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant={existingBookmark ? "default" : "outline"}
          size="sm"
          className="flex items-center gap-2"
        >
          {existingBookmark ? (
            <Bookmark className="h-4 w-4 fill-current" />
          ) : (
            <BookmarkPlus className="h-4 w-4" />
          )}
          {existingBookmark ? "Segnalibro" : "Aggiungi segnalibro"}
        </Button>
      </DialogTrigger>
      
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Aggiungi segnalibro</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Pagina corrente: {currentPage}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="note">Nota (opzionale)</Label>
            <Textarea
              id="note"
              placeholder="Aggiungi una nota a questo segnalibro..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Annulla
            </Button>
            <Button
              onClick={handleAddBookmark}
              disabled={addBookmark.isPending}
            >
              Salva segnalibro
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}