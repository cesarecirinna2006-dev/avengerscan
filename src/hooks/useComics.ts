import { useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";

export interface Comic {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  author: string | null;
  artist: string | null;
  status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  cover_image_url: string | null;
  rating: number;
  views: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  genres?: Genre[];
  chapters?: Chapter[];
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface Chapter {
  id: string;
  comic_id: string;
  chapter_number: number;
  title: string | null;
  pages: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  chapter_pages?: ChapterPage[];
}

export interface ChapterPage {
  id: string;
  chapter_id: string;
  page_number: number;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export const useComics = () => {
  const [comics, setComics] = useState<Comic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComics = async (options?: {
    featured?: boolean;
    limit?: number;
    search?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('comics')
        .select(`
          *,
          genres:comic_genres(
            genre:genres(*)
          ),
          chapters(id, chapter_number, title, is_published, created_at, pages)
        `)
        .order('created_at', { ascending: false });

      if (options?.featured) {
        query = query.eq('is_featured', true);
      }

      if (options?.search) {
        query = query.ilike('title', `%${options.search}%`);
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data, error: queryError } = await query;

      if (queryError) throw queryError;

      // Transform the data to flatten genres and filter published chapters
      const transformedComics = data?.map(comic => ({
        ...comic,
        status: comic.status as 'ongoing' | 'completed' | 'hiatus' | 'cancelled',
        genres: comic.genres?.map((cg: any) => cg.genre) || [],
        chapters: comic.chapters?.filter((ch: Chapter) => ch.is_published) || []
      })) || [];

      setComics(transformedComics as Comic[]);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching comics:', err);
    } finally {
      setLoading(false);
    }
  };

  const getComicBySlug = async (slug: string): Promise<Comic | null> => {
    try {
      const { data, error } = await supabase
        .from('comics')
        .select(`
          *,
          genres:comic_genres(
            genre:genres(*)
          ),
          chapters(*)
        `)
        .eq('slug', slug)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) return null;

      // Transform the data to flatten genres
      return {
        ...data,
        status: data.status as 'ongoing' | 'completed' | 'hiatus' | 'cancelled',
        genres: data.genres?.map((cg: any) => cg.genre) || [],
        chapters: data.chapters?.filter((ch: Chapter) => ch.is_published) || []
      } as Comic;
    } catch (err: any) {
      console.error('Error fetching comic:', err);
      return null;
    }
  };

  const incrementViews = async (comicId: string) => {
    try {
      // Silently increment views without causing errors
      const { error } = await supabase.rpc('increment_comic_views', { comic_id: comicId });
      if (error) {
        console.error('Error incrementing views:', error);
      }
    } catch (err) {
      // Silently handle error to prevent loops
      console.error('Error incrementing views:', err);
    }
  };

  useEffect(() => {
    fetchComics();
  }, []);

  const getChapterByNumber = async (comicSlug: string, chapterNumber: number): Promise<Chapter | null> => {
    try {
      // First get the comic ID
      const { data: comicData, error: comicError } = await supabase
        .from('comics')
        .select('id')
        .eq('slug', comicSlug)
        .maybeSingle();

      if (comicError) throw comicError;
      if (!comicData) return null;

      // Then get the chapter with its pages
      const { data, error } = await supabase
        .from('chapters')
        .select(`
          *,
          chapter_pages(*)
        `)
        .eq('chapter_number', chapterNumber)
        .eq('comic_id', comicData.id)
        .eq('is_published', true)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) return null;

      return {
        ...data,
        chapter_pages: data.chapter_pages?.sort((a: ChapterPage, b: ChapterPage) => a.page_number - b.page_number) || []
      } as Chapter;
    } catch (err: any) {
      console.error('Error fetching chapter:', err);
      return null;
    }
  };

  return {
    comics,
    loading,
    error,
    fetchComics,
    getComicBySlug,
    getChapterByNumber,
    incrementViews,
  };
};

export const useGenres = () => {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const { data, error } = await supabase
          .from('genres')
          .select('*')
          .order('name');

        if (error) throw error;
        setGenres(data || []);
      } catch (err) {
        console.error('Error fetching genres:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGenres();
  }, []);

  return { genres, loading };
};