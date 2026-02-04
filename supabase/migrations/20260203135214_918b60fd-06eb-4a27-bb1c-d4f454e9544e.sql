-- Insert sample showtimes for all movies across theaters
DO $$
DECLARE
  movie_rec RECORD;
  theater_rec RECORD;
  show_times_arr TEXT[] := ARRAY['10:00 AM', '1:00 PM', '4:00 PM', '7:00 PM', '10:00 PM'];
  st TEXT;
  base_date DATE := CURRENT_DATE;
  day_offset INTEGER;
  price_val NUMERIC;
BEGIN
  FOR movie_rec IN SELECT id FROM public.movies WHERE is_available = true LOOP
    FOR theater_rec IN SELECT id FROM public.theaters WHERE is_active = true LOOP
      FOR day_offset IN 0..6 LOOP
        FOREACH st IN ARRAY show_times_arr LOOP
          price_val := CASE 
            WHEN st = '10:00 AM' THEN 150
            WHEN st IN ('1:00 PM', '4:00 PM') THEN 250
            ELSE 350
          END;
          
          INSERT INTO public.movie_showtimes (movie_id, theater_id, show_date, show_time, price, available_seats)
          VALUES (
            movie_rec.id, 
            theater_rec.id, 
            base_date + day_offset,
            st,
            price_val,
            floor(random() * 50 + 50)::integer
          )
          ON CONFLICT (movie_id, theater_id, show_date, show_time) DO NOTHING;
        END LOOP;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;