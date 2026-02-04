import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Movie {
  id: string;
  title: string;
  description: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  rating: number;
  votes: string;
  genres: string[];
  language: string;
  release_date: string | null;
  duration: string | null;
  is_featured: boolean;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export const useMovies = () => {
  return useQuery({
    queryKey: ["movies"],
    queryFn: async (): Promise<Movie[]> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .eq("is_available", true)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return (data || []).map(movie => ({
        ...movie,
        rating: Number(movie.rating) || 0,
      }));
    },
  });
};

export const useFeaturedMovies = () => {
  return useQuery({
    queryKey: ["featured-movies"],
    queryFn: async (): Promise<Movie[]> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .eq("is_featured", true)
        .eq("is_available", true)
        .order("rating", { ascending: false });
      
      if (error) throw error;
      return (data || []).map(movie => ({
        ...movie,
        rating: Number(movie.rating) || 0,
      }));
    },
  });
};

export const useMovie = (id: string) => {
  return useQuery({
    queryKey: ["movie", id],
    queryFn: async (): Promise<Movie | null> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      
      if (error) throw error;
      if (!data) return null;
      return {
        ...data,
        rating: Number(data.rating) || 0,
      };
    },
    enabled: !!id,
  });
};
