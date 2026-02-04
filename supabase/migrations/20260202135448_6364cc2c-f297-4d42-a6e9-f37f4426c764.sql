-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create payment_status enum for bookings
CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');

-- Create user_roles table for role management (security best practice)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Create profiles table for user metadata
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create movies table
CREATE TABLE public.movies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    poster_url TEXT,
    backdrop_url TEXT,
    rating DECIMAL(3, 1) DEFAULT 0,
    votes TEXT DEFAULT '0',
    genres TEXT[] DEFAULT '{}',
    language TEXT NOT NULL DEFAULT 'English',
    release_date TEXT,
    duration TEXT,
    is_featured BOOLEAN DEFAULT false,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    movie_id UUID REFERENCES public.movies(id) ON DELETE CASCADE NOT NULL,
    booking_date DATE NOT NULL DEFAULT CURRENT_DATE,
    show_time TEXT NOT NULL,
    seats INTEGER NOT NULL DEFAULT 1,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    payment_status payment_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_preferences table
CREATE TABLE public.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    preferred_genres TEXT[] DEFAULT '{}',
    preferred_language TEXT DEFAULT 'English',
    notification_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check user role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_movies_updated_at
    BEFORE UPDATE ON public.movies
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON public.bookings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
    BEFORE UPDATE ON public.user_preferences
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
    ON public.user_roles FOR SELECT
    USING (auth.uid() = user_id);

-- RLS Policies for profiles
CREATE POLICY "Profiles are viewable by everyone"
    ON public.profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id);

-- RLS Policies for movies (publicly viewable, only admins can modify)
CREATE POLICY "Movies are viewable by everyone"
    ON public.movies FOR SELECT
    USING (true);

CREATE POLICY "Admins can insert movies"
    ON public.movies FOR INSERT
    WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update movies"
    ON public.movies FOR UPDATE
    USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete movies"
    ON public.movies FOR DELETE
    USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for bookings
CREATE POLICY "Users can view their own bookings"
    ON public.bookings FOR SELECT
    USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create their own bookings"
    ON public.bookings FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookings"
    ON public.bookings FOR UPDATE
    USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_preferences
CREATE POLICY "Users can view their own preferences"
    ON public.user_preferences FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own preferences"
    ON public.user_preferences FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences"
    ON public.user_preferences FOR UPDATE
    USING (auth.uid() = user_id);

-- Create function to handle new user registration (creates profile automatically)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user');
    
    INSERT INTO public.user_preferences (user_id)
    VALUES (NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Insert seed data for movies
INSERT INTO public.movies (title, description, poster_url, backdrop_url, rating, votes, genres, language, release_date, duration, is_featured, is_available) VALUES
('Pushpa 2: The Rule', 'Pushpa Raj continues his journey as a smuggler, facing new challenges and enemies.', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=750&fit=crop', 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=1080&fit=crop', 9.2, '1.2M', ARRAY['Action', 'Drama', 'Thriller'], 'Telugu', 'Dec 5, 2024', '2h 45m', true, true),
('Devara: Part 1', 'A tale of power, revenge, and redemption set against the backdrop of the sea.', 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=500&h=750&fit=crop', 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1920&h=1080&fit=crop', 8.8, '890K', ARRAY['Action', 'Adventure'], 'Telugu', 'Sep 27, 2024', '2h 58m', true, true),
('Stree 2', 'The haunting continues in this horror-comedy sequel.', 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=500&h=750&fit=crop', 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1920&h=1080&fit=crop', 8.5, '1.5M', ARRAY['Horror', 'Comedy'], 'Hindi', 'Aug 15, 2024', '2h 30m', true, true),
('Khel Khel Mein', 'A fun comedy-drama about secrets revealed during a party game.', 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=500&h=750&fit=crop', NULL, 7.8, '320K', ARRAY['Comedy', 'Drama'], 'Hindi', 'Aug 15, 2024', '2h 15m', false, true),
('Vedaa', 'A gripping action drama about justice and determination.', 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=500&h=750&fit=crop', NULL, 7.2, '180K', ARRAY['Action', 'Drama'], 'Hindi', 'Aug 15, 2024', '2h 20m', false, true),
('Kalki 2898 AD', 'An epic sci-fi adventure set in a dystopian future.', 'https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=500&h=750&fit=crop', NULL, 8.9, '2.1M', ARRAY['Sci-Fi', 'Action', 'Fantasy'], 'Telugu', 'Jun 27, 2024', '3h 1m', false, true),
('Bad Newz', 'A hilarious comedy about unexpected pregnancy twists.', 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=500&h=750&fit=crop', NULL, 6.5, '95K', ARRAY['Comedy', 'Romance'], 'Hindi', 'Jul 19, 2024', '2h 22m', false, true),
('Deadpool & Wolverine', 'The merc with a mouth teams up with the adamantium-clawed mutant.', 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=500&h=750&fit=crop', NULL, 9.0, '3.2M', ARRAY['Action', 'Comedy', 'Superhero'], 'English', 'Jul 26, 2024', '2h 8m', false, true),
('Singham Again', 'The fearless cop returns with more action-packed adventures.', 'https://images.unsplash.com/photo-1559583109-3e7968136c99?w=500&h=750&fit=crop', NULL, 8.3, '750K', ARRAY['Action', 'Thriller'], 'Hindi', 'Nov 1, 2024', '2h 45m', false, true),
('Bhool Bhulaiyaa 3', 'The haunted haveli returns with more scares and laughs.', 'https://images.unsplash.com/photo-1606567595334-d39972c85dfd?w=500&h=750&fit=crop', NULL, 8.1, '680K', ARRAY['Horror', 'Comedy'], 'Hindi', 'Nov 1, 2024', '2h 38m', false, true);