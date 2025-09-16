import { useState } from "react";
import { Plus, BookOpen, Lock, Globe, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useReadingLists, useReadingListComics } from "@/hooks/useReadingLists";
import { useAuth } from "@/hooks/useAuth";

export default function ReadingListManager() {
  const { user } = useAuth();
  const { readingLists, createReadingList, updateReadingList, deleteReadingList } = useReadingLists();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingList, setEditingList] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return;

    if (editingList) {
      await updateReadingList.mutateAsync({
        listId: editingList,
        name: name.trim(),
        description: description.trim() || undefined,
        isPublic,
      });
    } else {
      await createReadingList.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        isPublic,
      });
    }

    setName("");
    setDescription("");
    setIsPublic(false);
    setEditingList(null);
    setIsCreateOpen(false);
  };

  const handleEdit = (list: any) => {
    setName(list.name);
    setDescription(list.description || "");
    setIsPublic(list.is_public);
    setEditingList(list.id);
    setIsCreateOpen(true);
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold mb-2">Accesso richiesto</h3>
          <p className="text-muted-foreground">
            Effettua il login per creare e gestire le tue liste di lettura
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Le mie liste di lettura</h2>
          <p className="text-muted-foreground">
            Organizza i tuoi fumetti in liste personalizzate
          </p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nuova lista
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingList ? "Modifica lista" : "Crea nuova lista"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome della lista</Label>
                <Input
                  id="name"
                  placeholder="Es. Da leggere, Preferiti, Completati..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrizione (opzionale)</Label>
                <Textarea
                  id="description"
                  placeholder="Descrivi il contenuto di questa lista..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="public"
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                />
                <Label htmlFor="public">Lista pubblica</Label>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingList(null);
                    setName("");
                    setDescription("");
                    setIsPublic(false);
                  }}
                >
                  Annulla
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!name.trim() || createReadingList.isPending || updateReadingList.isPending}
                >
                  {editingList ? "Aggiorna" : "Crea lista"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {readingLists.map((list) => (
          <ReadingListCard
            key={list.id}
            list={list}
            onEdit={handleEdit}
            onDelete={(id) => deleteReadingList.mutate(id)}
          />
        ))}
      </div>

      {readingLists.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Nessuna lista</h3>
            <p className="text-muted-foreground mb-4">
              Crea la tua prima lista di lettura per organizzare i tuoi fumetti
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              Crea la prima lista
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ReadingListCard({ 
  list, 
  onEdit, 
  onDelete 
}: { 
  list: any; 
  onEdit: (list: any) => void;
  onDelete: (id: string) => void;
}) {
  const { comics } = useReadingListComics(list.id);

  return (
    <Card className="hover-scale animate-fade-in">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {list.name}
              {list.is_public ? (
                <Globe className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Lock className="h-4 w-4 text-muted-foreground" />
              )}
            </CardTitle>
            <Badge variant="secondary">{comics.length} fumetti</Badge>
          </div>
          
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(list)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(list.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {list.description && (
          <p className="text-sm text-muted-foreground mb-4">
            {list.description}
          </p>
        )}
        
        <div className="grid grid-cols-4 gap-1 mb-4">
          {comics.slice(0, 4).map((comic) => (
            <div
              key={comic.id}
              className="aspect-[3/4] bg-muted rounded overflow-hidden"
            >
              {comic.comics.cover_image_url && (
                <img
                  src={comic.comics.cover_image_url}
                  alt={comic.comics.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
        
        <Button variant="outline" className="w-full">
          Visualizza lista
        </Button>
      </CardContent>
    </Card>
  );
}