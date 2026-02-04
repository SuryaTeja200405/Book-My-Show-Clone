-- Create showtime_seats table for tracking individual seats
CREATE TABLE public.showtime_seats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  showtime_id UUID NOT NULL REFERENCES public.movie_showtimes(id) ON DELETE CASCADE,
  seat_row TEXT NOT NULL,
  seat_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'booked', 'reserved')),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  reserved_by UUID,
  reserved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(showtime_id, seat_row, seat_number)
);

-- Enable RLS
ALTER TABLE public.showtime_seats ENABLE ROW LEVEL SECURITY;

-- Everyone can view seats
CREATE POLICY "Seats are viewable by everyone" 
ON public.showtime_seats 
FOR SELECT 
USING (true);

-- Authenticated users can reserve/update their own reservations
CREATE POLICY "Users can update available or their own reserved seats" 
ON public.showtime_seats 
FOR UPDATE 
USING (
  status = 'available' 
  OR (status = 'reserved' AND reserved_by = auth.uid())
  OR has_role(auth.uid(), 'admin')
);

-- Create trigger for updated_at
CREATE TRIGGER update_showtime_seats_updated_at
BEFORE UPDATE ON public.showtime_seats
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for seat updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.showtime_seats;

-- Create function to generate seats for a showtime
CREATE OR REPLACE FUNCTION public.generate_showtime_seats(p_showtime_id UUID, p_rows INTEGER DEFAULT 10, p_cols INTEGER DEFAULT 12)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  row_labels TEXT[] := ARRAY['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  r INTEGER;
  c INTEGER;
  random_booked BOOLEAN;
BEGIN
  FOR r IN 1..p_rows LOOP
    FOR c IN 1..p_cols LOOP
      -- Randomly mark some seats as already booked (30% chance)
      random_booked := random() < 0.3;
      
      INSERT INTO public.showtime_seats (showtime_id, seat_row, seat_number, status)
      VALUES (
        p_showtime_id, 
        row_labels[r], 
        c,
        CASE WHEN random_booked THEN 'booked' ELSE 'available' END
      )
      ON CONFLICT (showtime_id, seat_row, seat_number) DO NOTHING;
    END LOOP;
  END LOOP;
END;
$$;

-- Generate seats for existing showtimes (just for today's showtimes to keep data manageable)
DO $$
DECLARE
  showtime_rec RECORD;
BEGIN
  FOR showtime_rec IN 
    SELECT id FROM public.movie_showtimes 
    WHERE show_date = CURRENT_DATE 
    LIMIT 50
  LOOP
    PERFORM public.generate_showtime_seats(showtime_rec.id, 8, 12);
  END LOOP;
END $$;