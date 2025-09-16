-- Create function to increment comic views
CREATE OR REPLACE FUNCTION public.increment_comic_views(comic_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE public.comics 
  SET views = views + 1 
  WHERE id = comic_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;