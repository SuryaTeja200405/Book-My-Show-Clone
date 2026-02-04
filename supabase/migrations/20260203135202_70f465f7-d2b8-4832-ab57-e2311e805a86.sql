-- Create theaters table
CREATE TABLE public.theaters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Mumbai',
  amenities TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create movie_showtimes table linking movies to theaters with specific times
CREATE TABLE public.movie_showtimes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  theater_id UUID NOT NULL REFERENCES public.theaters(id) ON DELETE CASCADE,
  show_date DATE NOT NULL DEFAULT CURRENT_DATE,
  show_time TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 250,
  available_seats INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(movie_id, theater_id, show_date, show_time)
);

-- Enable RLS on both tables
ALTER TABLE public.theaters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_showtimes ENABLE ROW LEVEL SECURITY;

-- Theaters are viewable by everyone
CREATE POLICY "Theaters are viewable by everyone" 
ON public.theaters 
FOR SELECT 
USING (true);

-- Admins can manage theaters
CREATE POLICY "Admins can insert theaters" 
ON public.theaters 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update theaters" 
ON public.theaters 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete theaters" 
ON public.theaters 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'));

-- Showtimes are viewable by everyone
CREATE POLICY "Showtimes are viewable by everyone" 
ON public.movie_showtimes 
FOR SELECT 
USING (true);

-- Admins can manage showtimes
CREATE POLICY "Admins can insert showtimes" 
ON public.movie_showtimes 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update showtimes" 
ON public.movie_showtimes 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete showtimes" 
ON public.movie_showtimes 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'));

-- Create triggers for updated_at
CREATE TRIGGER update_theaters_updated_at
BEFORE UPDATE ON public.theaters
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_movie_showtimes_updated_at
BEFORE UPDATE ON public.movie_showtimes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample theaters
INSERT INTO public.theaters (name, location, city, amenities) VALUES
('PVR ICON', 'Phoenix Palladium, Lower Parel', 'Mumbai', ARRAY['Dolby Atmos', 'Recliner Seats', 'Food Court']),
('INOX Megaplex', 'Inorbit Mall, Malad', 'Mumbai', ARRAY['IMAX', '4DX', 'Recliner Seats']),
('Cinepolis', 'Andheri West', 'Mumbai', ARRAY['Dolby Atmos', 'VIP Lounge']),
('PVR Juhu', 'Juhu Circle', 'Mumbai', ARRAY['Standard', 'Premium Seats']),
('Carnival Cinemas', 'IMAX Wadala', 'Mumbai', ARRAY['IMAX', 'Dolby Atmos']);