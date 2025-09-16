import { useState, useEffect } from 'react';
import { useComics, type Comic, type Chapter } from '@/hooks/useComics';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, FileText, Image, Upload } from 'lucide-react';

interface ChapterFormData {
  comic_id: string;
  chapter_number: number;
  title: string;
  is_published: boolean;
  pages: string[];
}

export default function ChapterManager() {
  const { comics, loading: comicsLoading, fetchComics } = useComics();
  const { toast } = useToast();
  const [selectedComic, setSelectedComic] = useState<string>('');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState<ChapterFormData>({
    comic_id: '',
    chapter_number: 1,
    title: '',
    is_published: false,
    pages: ['']
  });

  const resetForm = () => {
    setFormData({
      comic_id: selectedComic,
      chapter_number: 1,
      title: '',
      is_published: false,
      pages: ['']
    });
    setEditingChapter(null);
  };

  const fetchChapters = async (comicId: string) => {
    if (!comicId) return;
    
    setLoadingChapters(true);
    try {
      const { data, error } = await supabase
        .from('chapters')
        .select(`
          *,
          chapter_pages(*)
        `)
        .eq('comic_id', comicId)
        .order('chapter_number', { ascending: false });

      if (error) throw error;

      const transformedChapters = data?.map(chapter => ({
        ...chapter,
        chapter_pages: chapter.chapter_pages?.sort((a: any, b: any) => a.page_number - b.page_number) || []
      })) || [];

      setChapters(transformedChapters as Chapter[]);
    } catch (error: any) {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoadingChapters(false);
    }
  };

  useEffect(() => {
    if (selectedComic) {
      fetchChapters(selectedComic);
    } else {
      setChapters([]);
    }
  }, [selectedComic]);

  const handleEditChapter = async (chapter: Chapter) => {
    setEditingChapter(chapter);
    
    // Fetch chapter pages
    const { data: pages, error } = await supabase
      .from('chapter_pages')
      .select('*')
      .eq('chapter_id', chapter.id)
      .order('page_number');

    if (error) {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive"
      });
      return;
    }

    const pageUrls = pages?.map(p => p.image_url) || [''];
    setFormData({
      comic_id: chapter.comic_id,
      chapter_number: chapter.chapter_number,
      title: chapter.title || '',
      is_published: chapter.is_published,
      pages: pageUrls
    });
    setIsDialogOpen(true);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.comic_id) {
      toast({
        title: "Errore",
        description: "Seleziona un fumetto",
        variant: "destructive"
      });
      return;
    }

    // Check if we have at least one page URL
    const hasValidPages = formData.pages.some(page => page.trim());

    if (!hasValidPages) {
      toast({
        title: "Errore",
        description: "Aggiungi almeno una pagina",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    try {
      let chapterData;

      if (editingChapter) {
        // Update chapter
        const { error } = await supabase
          .from('chapters')
          .update({
            chapter_number: formData.chapter_number,
            title: formData.title || null,
            is_published: formData.is_published,
            pages: formData.pages.length
          })
          .eq('id', editingChapter.id);

        if (error) throw error;
        chapterData = editingChapter;

        // Delete existing pages
        await supabase
          .from('chapter_pages')
          .delete()
          .eq('chapter_id', editingChapter.id);
      } else {
        // Create chapter
        const { data, error } = await supabase
          .from('chapters')
          .insert({
            comic_id: formData.comic_id,
            chapter_number: formData.chapter_number,
            title: formData.title || null,
            is_published: formData.is_published,
            pages: formData.pages.length
          })
          .select()
          .single();

        if (error) throw error;
        chapterData = data;
      }

      // Process page URLs
      const pageInserts = [];
      for (let index = 0; index < formData.pages.length; index++) {
        const imageUrl = formData.pages[index];

        if (imageUrl.trim()) {
          pageInserts.push({
            chapter_id: chapterData.id,
            page_number: index + 1,
            image_url: imageUrl
          });
        }
      }

      // Insert pages
      if (pageInserts.length > 0) {
        const { error: pagesError } = await supabase
          .from('chapter_pages')
          .insert(pageInserts);

        if (pagesError) throw pagesError;
      }

      toast({
        title: "Successo",
        description: editingChapter ? "Capitolo aggiornato con successo" : "Capitolo creato con successo"
      });

      setIsDialogOpen(false);
      resetForm();
      fetchChapters(selectedComic);
    } catch (error: any) {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteChapter = async (chapter: Chapter) => {
    if (!confirm(`Sei sicuro di voler eliminare il capitolo ${chapter.chapter_number}?`)) return;

    try {
      const { error } = await supabase
        .from('chapters')
        .delete()
        .eq('id', chapter.id);

      if (error) throw error;

      toast({
        title: "Successo",
        description: "Capitolo eliminato con successo"
      });
      
      fetchChapters(selectedComic);
    } catch (error: any) {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const addPage = () => {
    setFormData(prev => ({
      ...prev,
      pages: [...prev.pages, '']
    }));
  };

  const removePage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      pages: prev.pages.filter((_, i) => i !== index)
    }));
  };

  const updatePage = (index: number, url: string) => {
    setFormData(prev => ({
      ...prev,
      pages: prev.pages.map((page, i) => i === index ? url : page)
    }));
  };



  if (comicsLoading) {
    return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Label htmlFor="comic-select">Seleziona Fumetto</Label>
            <Select value={selectedComic} onValueChange={setSelectedComic}>
              <SelectTrigger>
                <SelectValue placeholder="Scegli un fumetto..." />
              </SelectTrigger>
              <SelectContent>
                {comics.map(comic => (
                  <SelectItem key={comic.id} value={comic.id}>
                    {comic.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedComic && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuovo Capitolo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingChapter ? 'Modifica Capitolo' : 'Nuovo Capitolo'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingChapter ? 'Modifica i dettagli del capitolo' : 'Crea un nuovo capitolo'} - Inserisci i link delle immagini di Google Drive
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="chapter_number">Numero Capitolo *</Label>
                      <Input
                        id="chapter_number"
                        type="number"
                        min="1"
                        value={formData.chapter_number}
                        onChange={(e) => setFormData(prev => ({ ...prev, chapter_number: parseInt(e.target.value) || 1 }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="title">Titolo (opzionale)</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Titolo del capitolo"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_published"
                      checked={formData.is_published}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_published: checked }))}
                    />
                    <Label htmlFor="is_published">Capitolo pubblicato</Label>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Pagine del Capitolo</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addPage}>
                        <Plus className="h-4 w-4 mr-2" />
                        Aggiungi Pagina
                      </Button>
                    </div>
                    
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {formData.pages.map((page, index) => (
                        <div key={index} className="p-4 border rounded-lg space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Pagina {index + 1}</span>
                            {formData.pages.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removePage(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-sm">URL immagine Google Drive:</Label>
                            <Input
                              value={page}
                              onChange={(e) => updatePage(index, e.target.value)}
                              placeholder="https://drive.google.com/file/d/..."
                            />
                            <p className="text-xs text-muted-foreground">
                              Incolla il link di condivisione di Google Drive dell'immagine
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Annulla
                    </Button>
                    <Button type="submit" disabled={uploading}>
                      {uploading && <Upload className="h-4 w-4 mr-2 animate-spin" />}
                      {uploading ? 'Caricamento...' : (editingChapter ? 'Aggiorna' : 'Crea')}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {selectedComic && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Capitoli {loadingChapters && <span className="text-sm text-muted-foreground">(caricamento...)</span>}
          </h3>
          
          {loadingChapters ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          ) : chapters.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nessun capitolo trovato per questo fumetto</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {chapters.map(chapter => (
                <Card key={chapter.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <span className="font-semibold">Capitolo {chapter.chapter_number}</span>
                        </div>
                        {chapter.title && (
                          <span className="text-muted-foreground">- {chapter.title}</span>
                        )}
                        <Badge variant={chapter.is_published ? 'default' : 'outline'}>
                          {chapter.is_published ? 'Pubblicato' : 'Bozza'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Image className="h-4 w-4" />
                          <span>{chapter.pages} pagine</span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditChapter(chapter)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteChapter(chapter)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}