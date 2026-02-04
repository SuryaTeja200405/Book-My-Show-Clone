import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

export interface ShowtimeSeat {
  id: string;
  showtime_id: string;
  seat_row: string;
  seat_number: number;
  status: "available" | "booked" | "reserved";
  booking_id: string | null;
  reserved_by: string | null;
  reserved_at: string | null;
}

export const useShowtimeSeats = (showtimeId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["showtime-seats", showtimeId],
    queryFn: async (): Promise<ShowtimeSeat[]> => {
      // First, check if seats exist for this showtime
      const { data: existingSeats, error: checkError } = await supabase
        .from("showtime_seats")
        .select("id")
        .eq("showtime_id", showtimeId)
        .limit(1);

      if (checkError) throw checkError;

      // If no seats exist, generate them via RPC
      if (!existingSeats || existingSeats.length === 0) {
        const { error: rpcError } = await supabase.rpc("generate_showtime_seats", {
          p_showtime_id: showtimeId,
          p_rows: 8,
          p_cols: 12,
        });
        if (rpcError) throw rpcError;
      }

      // Fetch all seats for this showtime
      const { data, error } = await supabase
        .from("showtime_seats")
        .select("*")
        .eq("showtime_id", showtimeId)
        .order("seat_row")
        .order("seat_number");

      if (error) throw error;
      return (data || []) as ShowtimeSeat[];
    },
    enabled: !!showtimeId,
  });

  // Set up realtime subscription for seat updates
  useEffect(() => {
    if (!showtimeId) return;

    const channel = supabase
      .channel(`seats-${showtimeId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "showtime_seats",
          filter: `showtime_id=eq.${showtimeId}`,
        },
        () => {
          // Invalidate and refetch when any seat changes
          queryClient.invalidateQueries({ queryKey: ["showtime-seats", showtimeId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [showtimeId, queryClient]);

  return query;
};

export const useReserveSeats = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      seatIds,
      showtimeId,
      userId,
    }: {
      seatIds: string[];
      showtimeId: string;
      userId: string;
    }): Promise<void> => {
      const { error } = await supabase
        .from("showtime_seats")
        .update({
          status: "reserved",
          reserved_by: userId,
          reserved_at: new Date().toISOString(),
        })
        .in("id", seatIds)
        .eq("status", "available");

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["showtime-seats", variables.showtimeId],
      });
    },
  });
};

export const useBookSeats = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      seatIds,
      showtimeId,
      bookingId,
    }: {
      seatIds: string[];
      showtimeId: string;
      bookingId: string;
    }): Promise<void> => {
      const { error } = await supabase
        .from("showtime_seats")
        .update({
          status: "booked",
          booking_id: bookingId,
        })
        .in("id", seatIds);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["showtime-seats", variables.showtimeId],
      });
    },
  });
};

export const useReleaseSeats = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      seatIds,
      showtimeId,
    }: {
      seatIds: string[];
      showtimeId: string;
    }): Promise<void> => {
      const { error } = await supabase
        .from("showtime_seats")
        .update({
          status: "available",
          reserved_by: null,
          reserved_at: null,
        })
        .in("id", seatIds);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["showtime-seats", variables.showtimeId],
      });
    },
  });
};

// Group seats by row for display
export const groupSeatsByRow = (
  seats: ShowtimeSeat[]
): Map<string, ShowtimeSeat[]> => {
  const grouped = new Map<string, ShowtimeSeat[]>();

  seats.forEach((seat) => {
    const existing = grouped.get(seat.seat_row);
    if (existing) {
      existing.push(seat);
    } else {
      grouped.set(seat.seat_row, [seat]);
    }
  });

  // Sort seats within each row by seat number
  grouped.forEach((seats) => {
    seats.sort((a, b) => a.seat_number - b.seat_number);
  });

  return grouped;
};
