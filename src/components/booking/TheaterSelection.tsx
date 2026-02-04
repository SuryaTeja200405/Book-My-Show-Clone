import { useState } from "react";
import { format, addDays } from "date-fns";
import { Movie } from "@/hooks/useMovies";
import { useMovieShowtimes, groupShowtimesByTheater, MovieShowtime } from "@/hooks/useTheaters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TheaterSelectionProps {
  movie: Movie;
  onSelectShowtime: (showtime: MovieShowtime) => void;
  onBack: () => void;
}

const TheaterSelection = ({ movie, onSelectShowtime, onBack }: TheaterSelectionProps) => {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  
  const { data: showtimes, isLoading } = useMovieShowtimes(movie.id, selectedDate);
  const groupedShowtimes = showtimes ? groupShowtimesByTheater(showtimes) : new Map();
  
  // Generate next 7 days for date selection
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(new Date(), i);
    return {
      value: format(date, "yyyy-MM-dd"),
      day: format(date, "EEE"),
      date: format(date, "d"),
      month: format(date, "MMM"),
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-xl font-bold">Theaters Showing {movie.title}</h2>
          <p className="text-sm text-muted-foreground">{movie.duration} • {movie.language}</p>
        </div>
      </div>

      {/* Date Selection */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {dates.map((d) => (
          <button
            key={d.value}
            onClick={() => setSelectedDate(d.value)}
            className={cn(
              "flex flex-col items-center min-w-[60px] p-2 rounded-lg border transition-colors",
              selectedDate === d.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-secondary hover:bg-secondary/80 border-transparent"
            )}
          >
            <span className="text-xs font-medium">{d.day}</span>
            <span className="text-lg font-bold">{d.date}</span>
            <span className="text-xs">{d.month}</span>
          </button>
        ))}
      </div>

      {/* Theater List */}
      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
        {isLoading ? (
          // Loading skeleton
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-secondary rounded-lg p-4 space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
              <div className="flex gap-2">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-24" />
              </div>
            </div>
          ))
        ) : groupedShowtimes.size === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No showtimes available for this date.</p>
            <p className="text-sm">Try selecting a different date.</p>
          </div>
        ) : (
          Array.from(groupedShowtimes.values()).map(({ theater, showtimes }) => (
            <div key={theater.id} className="bg-secondary rounded-lg p-4 space-y-3">
              {/* Theater Info */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{theater.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{theater.location}</span>
                  </div>
                </div>
              </div>

              {/* Amenities */}
              {theater.amenities.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {theater.amenities.map((amenity) => (
                    <Badge key={amenity} variant="outline" className="text-xs">
                      {amenity}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Showtimes */}
              <div className="pt-2">
                <p className="text-xs font-medium text-muted-foreground mb-2">Showtimes</p>
                <ul className="flex flex-wrap gap-2" role="list">
                  {showtimes.map((showtime) => (
                    <li key={showtime.id}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectShowtime(showtime)}
                        className="flex flex-col items-center py-2 h-auto min-w-[90px] hover:bg-primary hover:text-primary-foreground"
                      >
                        <span className="font-medium">{showtime.show_time}</span>
                        <span className="text-xs text-muted-foreground">
                          ₹{showtime.price} • {showtime.available_seats} seats
                        </span>
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TheaterSelection;
