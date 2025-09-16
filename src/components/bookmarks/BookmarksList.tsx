import { useState } from "react";
import { Bookmark, Trash2, Edit, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

export default function BookmarksList() {
  const { user } = useAuth();
  const { bookmarks, updateBookmark, deleteBookmark } = useBookmarks();
  
  const [editingBookmark, setEditingBookmark] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");

  const handleEdit = (bookmark: any) => {
    setEditingBookmark(bookmark.id);
    setEditNote(bookmark.note || "");
  };

  const handleUpdate = async () => {
    if (!editingBookmark) return;

    await updateBookmark.mutateAsync({
      bookmarkId: editingBookmark,
      note: editNote.trim() || undefined,
    });

    setEditingBookmark(null);
    setEditNote("");
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold mb-2">Accesso richiesto</h3>
          <p className="text-muted-foreground">
            Effettua il login per vedere i tuoi segnalibri
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">I miei segnalibri</h2>
        <p className="text-muted-foreground">
          Punti salvati durante la lettura ({bookmarks.length} elementi)
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Bookmark className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Nessun segnalibro</h3>
            <p className="text-muted-foreground mb-4">
              I segnalibri che aggiungi durante la lettura appariranno qui
            </p>
            <Button asChild>
              <Link to="/catalog">Inizia a leggere</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((bookmark, index) => (
            <Card 
              key={bookmark.id} 
              className="animate-fade-in hover-scale"
              style={{ animationDelay: `${Math.min(index * 100, 500)}ms` }}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    {bookmark.comics.cover_image_url && (
                      <img
                        src={bookmark.comics.cover_image_url}
                        alt={bookmark.comics.title}
                        className="w-16 h-20 object-cover rounded"
                      />
                    )}
                    
                    <div className="space-y-2">
                      <h3 className="font-semibold">{bookmark.comics.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          Capitolo {bookmark.chapters.chapter_number}
                        </Badge>
                        <Badge variant="outline">
                          Pagina {bookmark.page_number}
                        </Badge>
                      </div>
                      
                      {bookmark.chapters.title && (
                        <p className="text-sm text-muted-foreground">
                          {bookmark.chapters.title}
                        </p>
                      )}
                      
                      <div className="text-xs text-muted-foreground">
                        {new Date(bookmark.created_at).toLocaleDateString("it-IT")}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(bookmark)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Eliminare il segnalibro?</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p>Sei sicuro di voler eliminare questo segnalibro?</p>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline">Annulla</Button>
                            <Button
                              variant="destructive"
                              onClick={() => deleteBookmark.mutate(bookmark.id)}
                            >
                              Elimina
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      asChild
                      size="sm"
                      className="ml-2"
                    >
                      <Link
                        to={`/title/${bookmark.comic_id}/chapter/${bookmark.chapters.chapter_number}`}
                        className="flex items-center gap-1"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Continua
                      </Link>
                    </Button>
                  </div>
                </div>
                
                {bookmark.note && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm">{bookmark.note}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Note Dialog */}
      <Dialog open={!!editingBookmark} onOpenChange={() => setEditingBookmark(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifica nota</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editNote">Nota</Label>
              <Textarea
                id="editNote"
                placeholder="Aggiungi una nota a questo segnalibro..."
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingBookmark(null)}>
                Annulla
              </Button>
              <Button
                onClick={handleUpdate}
                disabled={updateBookmark.isPending}
              >
                Salva modifiche
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}