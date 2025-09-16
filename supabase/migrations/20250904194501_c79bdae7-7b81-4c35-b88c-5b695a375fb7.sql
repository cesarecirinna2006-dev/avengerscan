-- Tabella per i fumetti preferiti degli utenti
CREATE TABLE public.favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comic_id UUID NOT NULL REFERENCES public.comics(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, comic_id)
);

-- Tabella per la cronologia di lettura
CREATE TABLE public.reading_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comic_id UUID NOT NULL REFERENCES public.comics(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  last_read_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  progress NUMERIC DEFAULT 1.0, -- Percentuale di completamento del capitolo (0.0 - 1.0)
  UNIQUE(user_id, chapter_id)
);

-- Tabella per i commenti sui fumetti
CREATE TABLE public.comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comic_id UUID NOT NULL REFERENCES public.comics(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5), -- Rating opzionale da 1 a 5 stelle
  is_approved BOOLEAN NOT NULL DEFAULT false, -- Moderazione dei commenti
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Abilita RLS per tutte le nuove tabelle
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Politiche RLS per favorites
CREATE POLICY "Users can view their own favorites" 
ON public.favorites 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own favorites" 
ON public.favorites 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all favorites" 
ON public.favorites 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Politiche RLS per reading_history
CREATE POLICY "Users can view their own reading history" 
ON public.reading_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own reading history" 
ON public.reading_history 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all reading history" 
ON public.reading_history 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Politiche RLS per comments
CREATE POLICY "Anyone can view approved comments" 
ON public.comments 
FOR SELECT 
USING (is_approved = true);

CREATE POLICY "Users can view their own comments" 
ON public.comments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create comments" 
ON public.comments 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id AND content IS NOT NULL AND trim(content) != '');

CREATE POLICY "Users can update their own unapproved comments" 
ON public.comments 
FOR UPDATE 
USING (auth.uid() = user_id AND is_approved = false);

CREATE POLICY "Admins can manage all comments" 
ON public.comments 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger per aggiornare updated_at sui commenti
CREATE TRIGGER update_comments_updated_at
BEFORE UPDATE ON public.comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Indici per migliorare le performance
CREATE INDEX idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX idx_favorites_comic_id ON public.favorites(comic_id);
CREATE INDEX idx_reading_history_user_id ON public.reading_history(user_id);
CREATE INDEX idx_reading_history_comic_id ON public.reading_history(comic_id);
CREATE INDEX idx_reading_history_last_read_at ON public.reading_history(last_read_at DESC);
CREATE INDEX idx_comments_comic_id ON public.comments(comic_id);
CREATE INDEX idx_comments_approved ON public.comments(is_approved, created_at DESC);
CREATE INDEX idx_comments_user_id ON public.comments(user_id);