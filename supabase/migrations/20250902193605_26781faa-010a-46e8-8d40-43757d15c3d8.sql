-- Create storage bucket for chapter pages
INSERT INTO storage.buckets (id, name, public) VALUES ('chapter-pages', 'chapter-pages', true);

-- Create policies for chapter pages storage
CREATE POLICY "Admins can upload chapter pages" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'chapter-pages' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update chapter pages" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'chapter-pages' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete chapter pages" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'chapter-pages' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view chapter pages" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'chapter-pages');