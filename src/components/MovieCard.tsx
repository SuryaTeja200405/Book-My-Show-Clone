import { useState } from "react";
import { Star, Heart } from "lucide-react";
import { Movie } from "@/hooks/useMovies";
import BookingDialog from "@/components/BookingDialog";

interface MovieCardProps {
  movie: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <>
      <div
        className="group relative rounded-lg overflow-hidden bg-card transition-all duration-300 hover:scale-[1.02] hover:shadow-xl cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ animationDelay: `${Math.random() * 0.2}s` }}
      >
        {/* Poster */}
        <div className="relative aspect-[2/3] overflow-hidden">
          <img
            src={movie.poster_url || "/placeholder.svg"}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Like Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsLiked(!isLiked);
            }}
            className="absolute top-3 right-3 p-2 rounded-full bg-card/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isLiked ? "fill-primary text-primary" : "text-foreground"
              }`}
            />
          </button>

          {/* Rating Badge */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2 py-1 rounded bg-card/90 backdrop-blur-sm">
            <Star className="h-3.5 w-3.5 text-gold fill-gold" />
            <span className="text-sm font-semibold">{movie.rating}</span>
            <span className="text-xs text-muted-foreground">/ 10</span>
          </div>

          {/* Book Tickets Overlay */}
          <div
            className={`absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-card to-transparent transform transition-all duration-300 ${
              isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
            }`}
          >
            <button 
              onClick={() => setBookingOpen(true)}
              className="w-full py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
            >
              Book Tickets
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-foreground line-clamp-1 mb-2 group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {movie.genres.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded"
              >
                {genre}
              </span>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">{movie.language}</p>
        </div>
      </div>

      {/* Booking Dialog */}
      <BookingDialog
        movie={movie}
        open={bookingOpen}
        onOpenChange={setBookingOpen}
      />
    </>
  );
};

export default MovieCard;
