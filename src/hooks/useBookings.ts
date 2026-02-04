import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface Booking {
  id: string;
  user_id: string;
  movie_id: string;
  booking_date: string;
  show_time: string;
  seats: number;
  total_amount: number;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  created_at: string;
  updated_at: string;
  movie?: {
    id: string;
    title: string;
    poster_url: string | null;
  };
}

export interface CreateBookingInput {
  movie_id: string;
  booking_date: string;
  show_time: string;
  seats: number;
  total_amount: number;
}

export const useBookings = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: async (): Promise<Booking[]> => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          movie:movies(id, title, poster_url)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return (data || []).map(booking => ({
        ...booking,
        total_amount: Number(booking.total_amount) || 0,
        payment_status: booking.payment_status as Booking["payment_status"],
      }));
    },
    enabled: !!user,
  });
};

export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (input: CreateBookingInput): Promise<Booking> => {
      if (!user) throw new Error("You must be logged in to create a booking");
      
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          movie_id: input.movie_id,
          booking_date: input.booking_date,
          show_time: input.show_time,
          seats: input.seats,
          total_amount: input.total_amount,
          payment_status: "pending",
        })
        .select()
        .single();
      
      if (error) throw error;
      return {
        ...data,
        total_amount: Number(data.total_amount) || 0,
        payment_status: data.payment_status as Booking["payment_status"],
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
};

export const useUpdateBookingPayment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: Booking["payment_status"] }): Promise<void> => {
      const { error } = await supabase
        .from("bookings")
        .update({ payment_status: status })
        .eq("id", bookingId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
};
