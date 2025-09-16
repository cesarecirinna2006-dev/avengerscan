-- Create table for chapter pages
CREATE TABLE public.chapter_pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(chapter_id, page_number)
);

-- Enable Row Level Security
ALTER TABLE public.chapter_pages ENABLE ROW LEVEL SECURITY;

-- Create policies for chapter pages
CREATE POLICY "Anyone can view published chapter pages" 
ON public.chapter_pages 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.chapters 
    WHERE chapters.id = chapter_pages.chapter_id 
    AND chapters.is_published = true
  )
);

CREATE POLICY "Admins can manage chapter pages" 
ON public.chapter_pages 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_chapter_pages_updated_at
BEFORE UPDATE ON public.chapter_pages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();