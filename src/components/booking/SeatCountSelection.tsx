import { useState, useRef, useEffect } from "react";
import { Movie } from "@/hooks/useMovies";
import { MovieShowtime, useMovieShowtimes } from "@/hooks/useTheaters";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, Users, MapPin, Calendar, Clock, ChevronRight } from "lucide-react";
import { format, addDays, isSameDay } from "date-fns";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface SeatCountSelectionProps {
  movie: Movie;
  showtime: MovieShowtime;
  seatCount: number;
  onSeatCountChange: (count: number) => void;
  onProceed: () => void;
  onBack: () => void;
  onShowtimeChange: (showtime: MovieShowtime) => void;
}

const SeatCountSelection = ({
  movie,
  showtime,
  seatCount,
  onSeatCountChange,
  onProceed,
  onBack,
  onShowtimeChange,
}: SeatCountSelectionProps) => {
  const [selectedDate, setSelectedDate] = useState(new Date(showtime.show_date));
  const { data: allShowtimes = [] } = useMovieShowtimes(movie.id);
  
  // Generate dates for the next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));
  
  // Filter showtimes for selected date, grouped by theater
  const showtimesForDate = allShowtimes.filter((st) =>
    isSameDay(new Date(st.show_date), selectedDate)
  );
  
  // Group by theater
  const theaterShowtimes = showtimesForDate.reduce((acc, st) => {
    const theaterId = st.theater?.id || st.theater_id || "unknown";
    const theaterName = st.theater?.name || (st.theater_id ? `Theater ${st.theater_id.slice(0, 6).toUpperCase()}` : "Theater");
    const theaterLocation = st.theater?.location || "";

    if (!acc[theaterId]) {
      acc[theaterId] = {
        theater: st.theater,
        theaterName,
        theaterLocation,
        showtimes: [],
      };
    }
    acc[theaterId].showtimes.push(st);
    return acc;
  }, {} as Record<string, { theater: MovieShowtime["theater"]; theaterName: string; theaterLocation: string; showtimes: MovieShowtime[] }>);

  const maxSeats = Math.min(8, showtime.available_seats);
  const estimatedTotal = seatCount * showtime.price;

  const handleShowtimeSelect = (newShowtime: MovieShowtime) => {
    onShowtimeChange(newShowtime);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-xl font-bold">Select Tickets</h2>
          <p className="text-sm text-muted-foreground">{movie.title}</p>
        </div>
      </div>

      {/* Current Selection Summary */}
      <div className="bg-secondary rounded-lg p-3 space-y-1">
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="font-medium">{showtime.theater?.name}</span>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{format(new Date(showtime.show_date), "EEE, MMM d")}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{showtime.show_time}</span>
          </div>
        </div>
      </div>

      {/* Seat Count Selection */}
      <div className="grid gap-2">
        <Label htmlFor="seats" className="flex items-center gap-2">
          <Users className="h-4 w-4" /> Number of Tickets
        </Label>
        <Select value={String(seatCount)} onValueChange={(v) => onSeatCountChange(Number(v))}>
          <SelectTrigger>
            <SelectValue placeholder="Select tickets" />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: maxSeats }, (_, i) => i + 1).map((num) => (
              <SelectItem key={num} value={String(num)}>
                {num} {num === 1 ? "Ticket" : "Tickets"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          ₹{showtime.price} per ticket • {showtime.available_seats} seats available
        </p>
      </div>

      {/* Horizontal Date Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Calendar className="h-4 w-4" /> Change Date
        </Label>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2 pb-2">
            {dates.map((date) => {
              const isSelected = isSameDay(date, selectedDate);
              const hasShowtimes = allShowtimes.some((st) =>
                isSameDay(new Date(st.show_date), date)
              );
              
              return (
                <button
                  key={date.toISOString()}
                  onClick={() => hasShowtimes && setSelectedDate(date)}
                  disabled={!hasShowtimes}
                  className={`flex flex-col items-center justify-center min-w-[60px] px-3 py-2 rounded-lg border-2 transition-all ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : hasShowtimes
                      ? "border-border hover:border-primary/50 bg-secondary"
                      : "border-border/50 bg-muted/30 text-muted-foreground opacity-50 cursor-not-allowed"
                  }`}
                >
                  <span className="text-xs font-medium uppercase">
                    {format(date, "EEE")}
                  </span>
                  <span className="text-lg font-bold">{format(date, "d")}</span>
                  <span className="text-xs">{format(date, "MMM")}</span>
                </button>
              );
            })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      {/* Theaters & Showtimes for Selected Date */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2">
          <Clock className="h-4 w-4" /> Available Showtimes
        </Label>
        
        {Object.keys(theaterShowtimes).length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No showtimes available for this date
          </p>
        ) : (
          <div className="space-y-3 max-h-[200px] overflow-y-auto">
            {Object.values(theaterShowtimes).map(({ theater, theaterName, theaterLocation, showtimes }) => (
              <div key={theater?.id || theaterName} className="bg-secondary rounded-lg p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">{theaterName}</span>
                </div>
                {theaterLocation && (
                  <p className="text-xs text-muted-foreground -mt-1">
                    {theaterLocation}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {showtimes
                    .sort((a, b) => a.show_time.localeCompare(b.show_time))
                    .map((st) => {
                      const isCurrentShowtime = st.id === showtime.id;
                      return (
                        <Button
                          key={st.id}
                          variant={isCurrentShowtime ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleShowtimeSelect(st)}
                          className={`text-xs ${
                            isCurrentShowtime ? "" : "hover:border-primary"
                          }`}
                        >
                          {st.show_time}
                          <span className="ml-1 text-[10px] opacity-70">
                            ₹{st.price}
                          </span>
                        </Button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Estimated Price */}
      <div className="bg-primary/10 rounded-lg p-3">
        <div className="flex justify-between items-center">
          <span className="text-sm">Estimated Total</span>
          <span className="text-xl font-bold text-primary">
            ₹{estimatedTotal.toLocaleString()}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {seatCount} x ₹{showtime.price} per ticket
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={onProceed} className="flex-1">
          Select Seats <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
};

export default SeatCountSelection;
