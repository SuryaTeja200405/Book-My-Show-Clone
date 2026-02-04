import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFeaturedMovies, Movie } from "@/hooks/useMovies";
import BookingDialog from "@/components/BookingDialog";
import { Skeleton } from "@/components/ui/skeleton";

const HeroCarousel = () => {
  const { data: featuredMovies, isLoading } = useFeaturedMovies();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  const movies = featuredMovies || [];

  useEffect(() => {
    if (movies.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [movies.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  };

  const handleBookNow = (movie: Movie) => {
    setSelectedMovie(movie);
    setBookingOpen(true);
  };

  if (isLoading) {
    return (
      <section className="relative h-[50vh] md:h-[70vh] overflow-hidden">
        <Skeleton className="w-full h-full" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-8 md:pb-16">
            <Skeleton className="h-12 w-1/2 mb-4" />
            <Skeleton className="h-6 w-1/3 mb-4" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </section>
    );
  }

  if (movies.length === 0) {
    return (
      <section className="relative h-[50vh] md:h-[70vh] bg-secondary flex items-center justify-center">
        <p className="text-muted-foreground">No featured movies available</p>
      </section>
    );
  }

  const currentMovie = movies[currentIndex];

  return (
    <section className="relative h-[50vh] md:h-[70vh] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        {movies.map((movie, index) => (
          <div
            key={movie.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={movie.backdrop_url || movie.poster_url || ""}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative h-full flex items-end">
        <div className="container mx-auto px-4 pb-8 md:pb-16">
          <div className="max-w-2xl animate-fade-in">
            {/* Rating Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/80 backdrop-blur-sm mb-4">
              <Star className="h-4 w-4 text-gold fill-gold" />
              <span className="font-semibold">{currentMovie.rating}</span>
              <span className="text-muted-foreground text-sm">/ 10</span>
              <span className="text-muted-foreground text-sm">
                • {currentMovie.votes} Votes
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              {currentMovie.title}
            </h1>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-3 text-sm md:text-base text-muted-foreground mb-4">
              <span>{currentMovie.duration}</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              {currentMovie.genres.slice(0, 3).map((genre, i) => (
                <span key={genre}>
                  {genre}
                  {i < Math.min(currentMovie.genres.length - 1, 2) && ", "}
                </span>
              ))}
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              <span>{currentMovie.language}</span>
            </div>

            {/* Description */}
            {currentMovie.description && (
              <p className="text-muted-foreground text-sm md:text-base mb-6 line-clamp-2 max-w-lg">
                {currentMovie.description}
              </p>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button 
                size="lg" 
                className="gap-2"
                onClick={() => handleBookNow(currentMovie)}
              >
                Book Tickets
              </Button>
              <Button size="lg" variant="outline" className="gap-2">
                <Play className="h-4 w-4" />
                Watch Trailer
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-card/50 backdrop-blur-sm hover:bg-card transition-colors hidden md:block"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-card/50 backdrop-blur-sm hover:bg-card transition-colors hidden md:block"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? "w-8 bg-primary"
                : "w-2 bg-muted-foreground/50 hover:bg-muted-foreground"
            }`}
          />
        ))}
      </div>

      {/* Booking Dialog */}
      {selectedMovie && (
        <BookingDialog
          movie={selectedMovie}
          open={bookingOpen}
          onOpenChange={setBookingOpen}
        />
      )}
    </section>
  );
};

export default HeroCarousel;
