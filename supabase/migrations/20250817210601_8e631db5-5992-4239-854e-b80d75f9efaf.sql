-- Create genres table
CREATE TABLE public.genres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create comics table
CREATE TABLE public.comics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    author TEXT,
    artist TEXT,
    status TEXT CHECK (status IN ('ongoing', 'completed', 'hiatus', 'cancelled')) DEFAULT 'ongoing',
    cover_image_url TEXT,
    rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5) DEFAULT 0,
    views INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create comic_genres junction table (many-to-many relationship)
CREATE TABLE public.comic_genres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comic_id UUID REFERENCES public.comics(id) ON DELETE CASCADE NOT NULL,
    genre_id UUID REFERENCES public.genres(id) ON DELETE CASCADE NOT NULL,
    UNIQUE(comic_id, genre_id)
);

-- Create chapters table
CREATE TABLE public.chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comic_id UUID REFERENCES public.comics(id) ON DELETE CASCADE NOT NULL,
    chapter_number DECIMAL(4,1) NOT NULL,
    title TEXT,
    pages INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(comic_id, chapter_number)
);

-- Enable Row Level Security
ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comic_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;

-- RLS policies for public reading (anyone can read comics/genres/chapters)
CREATE POLICY "Anyone can view genres"
ON public.genres FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can view published comics"
ON public.comics FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can view comic genres"
ON public.comic_genres FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can view published chapters"
ON public.chapters FOR SELECT TO anon, authenticated
USING (is_published = true OR auth.uid() IS NOT NULL);

-- Admin-only policies for content management
CREATE POLICY "Admins can manage genres"
ON public.genres FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage comics"
ON public.comics FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage comic genres"
ON public.comic_genres FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage chapters"
ON public.chapters FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create indexes for better performance
CREATE INDEX idx_comics_slug ON public.comics(slug);
CREATE INDEX idx_comics_status ON public.comics(status);
CREATE INDEX idx_comics_featured ON public.comics(is_featured);
CREATE INDEX idx_comics_rating ON public.comics(rating DESC);
CREATE INDEX idx_comics_views ON public.comics(views DESC);
CREATE INDEX idx_chapters_comic_id ON public.chapters(comic_id);
CREATE INDEX idx_chapters_number ON public.chapters(chapter_number);
CREATE INDEX idx_comic_genres_comic_id ON public.comic_genres(comic_id);
CREATE INDEX idx_comic_genres_genre_id ON public.comic_genres(genre_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_comics_updated_at
    BEFORE UPDATE ON public.comics
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_chapters_updated_at
    BEFORE UPDATE ON public.chapters
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some sample genres
INSERT INTO public.genres (name, slug, description) VALUES
('Azione', 'azione', 'Manga pieni di combattimenti e avventure mozzafiato'),
('Avventura', 'avventura', 'Storie epiche di viaggi e scoperte'),
('Commedia', 'commedia', 'Manga divertenti e leggeri'),
('Drammatico', 'drammatico', 'Storie intense e profonde'),
('Fantasy', 'fantasy', 'Mondi magici e creature fantastiche'),
('Horror', 'horror', 'Storie spaventose e inquietanti'),
('Romantico', 'romantico', 'Storie d''amore e relazioni'),
('Sci-Fi', 'sci-fi', 'Fantascienza e tecnologie futuristiche'),
('Slice of Life', 'slice-of-life', 'Storie della vita quotidiana'),
('Soprannaturale', 'soprannaturale', 'Elementi magici e misteriosi');

-- Insert some sample comics
INSERT INTO public.comics (title, slug, description, author, artist, status, rating, views, is_featured) VALUES
('Dragon Ball Z', 'dragon-ball-z', 'Le avventure di Goku e dei suoi amici nella lotta contro nemici sempre più potenti', 'Akira Toriyama', 'Akira Toriyama', 'completed', 4.8, 15420, true),
('One Piece', 'one-piece', 'La ricerca del tesoro più grande del mondo da parte di Monkey D. Luffy e la sua ciurma', 'Eiichiro Oda', 'Eiichiro Oda', 'ongoing', 4.9, 28350, true),
('Naruto', 'naruto', 'La storia di un giovane ninja che sogna di diventare Hokage del suo villaggio', 'Masashi Kishimoto', 'Masashi Kishimoto', 'completed', 4.7, 22100, true),
('Attack on Titan', 'attack-on-titan', 'L''umanità lotta per la sopravvivenza contro i misteriosi Titani', 'Hajime Isayama', 'Hajime Isayama', 'completed', 4.6, 19800, true),
('My Hero Academia', 'my-hero-academia', 'In un mondo dove quasi tutti hanno superpoteri, un ragazzo senza poteri sogna di diventare un eroe', 'Kohei Horikoshi', 'Kohei Horikoshi', 'ongoing', 4.5, 16700, false);

-- Link comics with genres
INSERT INTO public.comic_genres (comic_id, genre_id) 
SELECT c.id, g.id FROM public.comics c, public.genres g 
WHERE (c.slug = 'dragon-ball-z' AND g.slug IN ('azione', 'avventura', 'fantasy'))
   OR (c.slug = 'one-piece' AND g.slug IN ('azione', 'avventura', 'commedia'))
   OR (c.slug = 'naruto' AND g.slug IN ('azione', 'avventura', 'drammatico'))
   OR (c.slug = 'attack-on-titan' AND g.slug IN ('azione', 'drammatico', 'horror'))
   OR (c.slug = 'my-hero-academia' AND g.slug IN ('azione', 'soprannaturale', 'slice-of-life'));

-- Insert sample chapters
INSERT INTO public.chapters (comic_id, chapter_number, title, pages, is_published)
SELECT c.id, 1, 'Il primo capitolo', 20, true FROM public.comics c WHERE c.slug = 'dragon-ball-z'
UNION ALL
SELECT c.id, 2, 'La sfida inizia', 22, true FROM public.comics c WHERE c.slug = 'dragon-ball-z'
UNION ALL
SELECT c.id, 1, 'Romance Dawn', 19, true FROM public.comics c WHERE c.slug = 'one-piece'
UNION ALL
SELECT c.id, 2, 'Quello col cappello di paglia', 20, true FROM public.comics c WHERE c.slug = 'one-piece'
UNION ALL
SELECT c.id, 1, 'Uzumaki Naruto', 18, true FROM public.comics c WHERE c.slug = 'naruto';