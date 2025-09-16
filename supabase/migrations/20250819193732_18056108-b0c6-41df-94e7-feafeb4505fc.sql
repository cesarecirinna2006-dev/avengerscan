-- Update function to be secure with proper search_path
CREATE OR REPLACE FUNCTION public.increment_comic_views(comic_id uuid)
RETURNS void 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.comics 
  SET views = views + 1 
  WHERE id = comic_id;
END;
$$;