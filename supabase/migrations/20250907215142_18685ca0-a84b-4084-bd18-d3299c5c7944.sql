-- Create reviews table for ratings and reviews
CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comic_id UUID NOT NULL REFERENCES public.comics(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  is_spoiler BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, comic_id)
);

-- Create reading lists table
CREATE TABLE public.reading_lists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reading list comics junction table
CREATE TABLE public.reading_list_comics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reading_list_id UUID NOT NULL REFERENCES public.reading_lists(id) ON DELETE CASCADE,
  comic_id UUID NOT NULL REFERENCES public.comics(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(reading_list_id, comic_id)
);

-- Create bookmarks table
CREATE TABLE public.bookmarks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comic_id UUID NOT NULL REFERENCES public.comics(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL DEFAULT 1,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user statistics table
CREATE TABLE public.user_statistics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  total_chapters_read INTEGER DEFAULT 0,
  total_reading_time INTEGER DEFAULT 0, -- in minutes
  favorite_genres TEXT[],
  reading_streak INTEGER DEFAULT 0,
  last_read_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_list_comics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_statistics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for reviews
CREATE POLICY "Users can view all approved reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users can create their own reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own reviews" ON public.reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own reviews" ON public.reviews FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all reviews" ON public.reviews FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for reading lists
CREATE POLICY "Users can view public reading lists" ON public.reading_lists FOR SELECT USING (is_public = true OR auth.uid() = user_id);
CREATE POLICY "Users can manage their own reading lists" ON public.reading_lists FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all reading lists" ON public.reading_lists FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for reading list comics
CREATE POLICY "Users can view public reading list comics" ON public.reading_list_comics FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.reading_lists WHERE reading_lists.id = reading_list_comics.reading_list_id AND (reading_lists.is_public = true OR reading_lists.user_id = auth.uid()))
);
CREATE POLICY "Users can manage their own reading list comics" ON public.reading_list_comics FOR ALL USING (
  EXISTS (SELECT 1 FROM public.reading_lists WHERE reading_lists.id = reading_list_comics.reading_list_id AND reading_lists.user_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.reading_lists WHERE reading_lists.id = reading_list_comics.reading_list_id AND reading_lists.user_id = auth.uid())
);

-- Create RLS policies for bookmarks
CREATE POLICY "Users can manage their own bookmarks" ON public.bookmarks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all bookmarks" ON public.bookmarks FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for user statistics
CREATE POLICY "Users can view their own statistics" ON public.user_statistics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own statistics" ON public.user_statistics FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own statistics" ON public.user_statistics FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all statistics" ON public.user_statistics FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Create triggers for updated_at columns
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_reading_lists_updated_at BEFORE UPDATE ON public.reading_lists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bookmarks_updated_at BEFORE UPDATE ON public.bookmarks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_user_statistics_updated_at BEFORE UPDATE ON public.user_statistics FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to update user statistics when reading history changes
CREATE OR REPLACE FUNCTION update_user_statistics()
RETURNS TRIGGER AS $$
BEGIN
  -- Update or insert user statistics
  INSERT INTO public.user_statistics (user_id, total_chapters_read, last_read_date)
  VALUES (NEW.user_id, 1, CURRENT_DATE)
  ON CONFLICT (user_id) DO UPDATE SET
    total_chapters_read = user_statistics.total_chapters_read + 1,
    last_read_date = CURRENT_DATE,
    reading_streak = CASE 
      WHEN user_statistics.last_read_date = CURRENT_DATE - INTERVAL '1 day' THEN user_statistics.reading_streak + 1
      WHEN user_statistics.last_read_date = CURRENT_DATE THEN user_statistics.reading_streak
      ELSE 1
    END,
    updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger to update statistics on reading history insert
CREATE TRIGGER update_statistics_on_read 
  AFTER INSERT ON public.reading_history 
  FOR EACH ROW EXECUTE FUNCTION update_user_statistics();

-- Create indexes for better performance
CREATE INDEX idx_reviews_comic_id ON public.reviews(comic_id);
CREATE INDEX idx_reviews_user_id ON public.reviews(user_id);
CREATE INDEX idx_reviews_rating ON public.reviews(rating);
CREATE INDEX idx_reading_lists_user_id ON public.reading_lists(user_id);
CREATE INDEX idx_reading_lists_public ON public.reading_lists(is_public);
CREATE INDEX idx_reading_list_comics_list_id ON public.reading_list_comics(reading_list_id);
CREATE INDEX idx_reading_list_comics_comic_id ON public.reading_list_comics(comic_id);
CREATE INDEX idx_bookmarks_user_id ON public.bookmarks(user_id);
CREATE INDEX idx_bookmarks_comic_id ON public.bookmarks(comic_id);
CREATE INDEX idx_user_statistics_user_id ON public.user_statistics(user_id);