import { useState, useEffect } from 'react';
import { useComics, useGenres, type Comic, type Genre } from '@/hooks/useComics';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';

interface ComicFormData {
  title: string;
  slug: string;
  description: string;
  author: string;
  artist: string;
  status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  cover_image_url: string;
  is_featured: boolean;
  genreIds: string[];
}

export default function ComicManager() {
  const { comics, loading, fetchComics } = useComics();
  const { genres } = useGenres();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingComic, setEditingComic] = useState<Comic | null>(null);
  const [formData, setFormData] = useState<ComicFormData>({
    title: '',
    slug: '',
    description: '',
    author: '',
    artist: '',
    status: 'ongoing',
    cover_image_url: '',
    is_featured: false,
    genreIds: []
  });

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      description: '',
      author: '',
      artist: '',
      status: 'ongoing',
      cover_image_url: '',
      is_featured: false,
      genreIds: []
    });
    setEditingComic(null);
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: editingComic ? prev.slug : generateSlug(title)
    }));
  };

  const handleEditComic = (comic: Comic) => {
    setEditingComic(comic);
    setFormData({
      title: comic.title,
      slug: comic.slug,
      description: comic.description || '',
      author: comic.author || '',
      artist: comic.artist || '',
      status: comic.status,
      cover_image_url: comic.cover_image_url || '',
      is_featured: comic.is_featured,
      genreIds: comic.genres?.map(g => g.id) || []
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast({
        title: "Errore",
        description: "Il titolo è obbligatorio",
        variant: "destructive"
      });
      return;
    }

    try {
      if (editingComic) {
        // Update comic
        const { error } = await supabase
          .from('comics')
          .update({
            title: formData.title,
            slug: formData.slug,
            description: formData.description || null,
            author: formData.author || null,
            artist: formData.artist || null,
            status: formData.status,
            cover_image_url: formData.cover_image_url || null,
            is_featured: formData.is_featured
          })
          .eq('id', editingComic.id);

        if (error) throw error;

        // Handle genres
        await supabase
          .from('comic_genres')
          .delete()
          .eq('comic_id', editingComic.id);

        if (formData.genreIds.length > 0) {
          const genreInserts = formData.genreIds.map(genreId => ({
            comic_id: editingComic.id,
            genre_id: genreId
          }));

          const { error: genreError } = await supabase
            .from('comic_genres')
            .insert(genreInserts);

          if (genreError) throw genreError;
        }

        toast({
          title: "Successo",
          description: "Fumetto aggiornato con successo"
        });
      } else {
        // Create comic
        const { data: comicData, error } = await supabase
          .from('comics')
          .insert({
            title: formData.title,
            slug: formData.slug,
            description: formData.description || null,
            author: formData.author || null,
            artist: formData.artist || null,
            status: formData.status,
            cover_image_url: formData.cover_image_url || null,
            is_featured: formData.is_featured
          })
          .select()
          .single();

        if (error) throw error;

        // Handle genres
        if (formData.genreIds.length > 0) {
          const genreInserts = formData.genreIds.map(genreId => ({
            comic_id: comicData.id,
            genre_id: genreId
          }));

          const { error: genreError } = await supabase
            .from('comic_genres')
            .insert(genreInserts);

          if (genreError) throw genreError;
        }

        toast({
          title: "Successo",
          description: "Fumetto creato con successo"
        });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchComics();
    } catch (error: any) {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteComic = async (comic: Comic) => {
    if (!confirm(`Sei sicuro di voler eliminare "${comic.title}"?`)) return;

    try {
      const { error } = await supabase
        .from('comics')
        .delete()
        .eq('id', comic.id);

      if (error) throw error;

      toast({
        title: "Successo",
        description: "Fumetto eliminato con successo"
      });
      
      fetchComics();
    } catch (error: any) {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleGenreChange = (genreId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      genreIds: checked 
        ? [...prev.genreIds, genreId]
        : prev.genreIds.filter(id => id !== genreId)
    }));
  };

  if (loading) {
    return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Fumetti ({comics.length})</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Nuovo Fumetto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingComic ? 'Modifica Fumetto' : 'Nuovo Fumetto'}
              </DialogTitle>
              <DialogDescription>
                {editingComic ? 'Modifica i dettagli del fumetto' : 'Crea un nuovo fumetto nella libreria'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titolo *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Inserisci il titolo"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="url-del-fumetto"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrizione</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descrizione del fumetto"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="author">Autore</Label>
                  <Input
                    id="author"
                    value={formData.author}
                    onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                    placeholder="Nome autore"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="artist">Artista</Label>
                  <Input
                    id="artist"
                    value={formData.artist}
                    onChange={(e) => setFormData(prev => ({ ...prev, artist: e.target.value }))}
                    placeholder="Nome artista"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Stato</Label>
                  <Select value={formData.status} onValueChange={(value: any) => setFormData(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ongoing">In corso</SelectItem>
                      <SelectItem value="completed">Completato</SelectItem>
                      <SelectItem value="hiatus">In pausa</SelectItem>
                      <SelectItem value="cancelled">Cancellato</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cover_image_url">URL Copertina</Label>
                  <Input
                    id="cover_image_url"
                    value={formData.cover_image_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, cover_image_url: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Generi</Label>
                <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                  {genres.map(genre => (
                    <div key={genre.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={genre.id}
                        checked={formData.genreIds.includes(genre.id)}
                        onCheckedChange={(checked) => handleGenreChange(genre.id, checked as boolean)}
                      />
                      <Label htmlFor={genre.id} className="text-sm">{genre.name}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                />
                <Label htmlFor="is_featured">Fumetto in evidenza</Label>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit">
                  {editingComic ? 'Aggiorna' : 'Crea'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {comics.map(comic => (
          <Card key={comic.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4 flex-1">
                  {comic.cover_image_url && (
                    <img 
                      src={comic.cover_image_url} 
                      alt={comic.title}
                      className="w-16 h-20 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{comic.title}</h4>
                      {comic.is_featured && (
                        <Badge variant="secondary">In evidenza</Badge>
                      )}
                      <Badge variant={
                        comic.status === 'completed' ? 'default' :
                        comic.status === 'ongoing' ? 'secondary' :
                        comic.status === 'hiatus' ? 'outline' : 'destructive'
                      }>
                        {comic.status === 'ongoing' ? 'In corso' :
                         comic.status === 'completed' ? 'Completato' :
                         comic.status === 'hiatus' ? 'In pausa' : 'Cancellato'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {comic.author && `Autore: ${comic.author}`}
                      {comic.author && comic.artist && ' | '}
                      {comic.artist && `Artista: ${comic.artist}`}
                    </p>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {comic.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span><Eye className="inline h-3 w-3 mr-1" />{comic.views} visualizzazioni</span>
                      <span>★ {comic.rating}</span>
                      <span>{comic.chapters?.length || 0} capitoli</span>
                    </div>
                    {comic.genres && comic.genres.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {comic.genres.map(genre => (
                          <Badge key={genre.id} variant="outline" className="text-xs">
                            {genre.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditComic(comic)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteComic(comic)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}