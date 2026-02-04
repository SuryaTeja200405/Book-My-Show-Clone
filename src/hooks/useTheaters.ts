import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Theater {
  id: string;
  name: string;
  location: string;
  city: string;
  amenities: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MovieShowtime {
  id: string;
  movie_id: string;
  theater_id: string;
  show_date: string;
  show_time: string;
  price: number;
  available_seats: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  theater?: Theater;
}

export const useTheaters = () => {
  return useQuery({
    queryKey: ["theaters"],
    queryFn: async (): Promise<Theater[]> => {
      const { data, error } = await supabase
        .from("theaters")
        .select("*")
        .eq("is_active", true)
        .order("name");
      
      if (error) throw error;
      return (data || []).map(theater => ({
        ...theater,
        amenities: theater.amenities || [],
      }));
    },
  });
};

export const useMovieShowtimes = (movieId: string, date?: string) => {
  return useQuery({
    queryKey: ["movie-showtimes", movieId, date],
    queryFn: async (): Promise<MovieShowtime[]> => {
      let query = supabase
        .from("movie_showtimes")
        .select(`
          *,
          theater:theaters(*)
        `)
        .eq("movie_id", movieId)
        .eq("is_active", true)
        .gt("available_seats", 0);
      
      if (date) {
        query = query.eq("show_date", date);
      }
      
      const { data, error } = await query.order("show_time");
      
      if (error) throw error;
      return (data || []).map(showtime => ({
        ...showtime,
        price: Number(showtime.price) || 0,
      }));
    },
    enabled: !!movieId,
  });
};

// Group showtimes by theater
export const groupShowtimesByTheater = (showtimes: MovieShowtime[]): Map<string, { theater: Theater; showtimes: MovieShowtime[] }> => {
  const grouped = new Map<string, { theater: Theater; showtimes: MovieShowtime[] }>();
  
  showtimes.forEach(showtime => {
    if (!showtime.theater) return;
    
    const existing = grouped.get(showtime.theater_id);
    if (existing) {
      existing.showtimes.push(showtime);
    } else {
      grouped.set(showtime.theater_id, {
        theater: showtime.theater,
        showtimes: [showtime],
      });
    }
  });
  
  return grouped;
};
