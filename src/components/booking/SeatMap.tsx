import { useState, useMemo } from "react";
import { Movie } from "@/hooks/useMovies";
import { MovieShowtime } from "@/hooks/useTheaters";
import { useShowtimeSeats, groupSeatsByRow, ShowtimeSeat } from "@/hooks/useSeats";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Monitor, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface SeatMapProps {
  movie: Movie;
  showtime: MovieShowtime;
  maxSeats: number;
  selectedSeats: ShowtimeSeat[];
  onSeatsChange: (seats: ShowtimeSeat[]) => void;
  onProceed: () => void;
  onBack: () => void;
}

const SeatMap = ({
  movie,
  showtime,
  maxSeats,
  selectedSeats,
  onSeatsChange,
  onProceed,
  onBack,
}: SeatMapProps) => {
  const { data: seats, isLoading, error } = useShowtimeSeats(showtime.id);
  const groupedSeats = useMemo(() => (seats ? groupSeatsByRow(seats) : new Map()), [seats]);
  
  const totalAmount = selectedSeats.length * showtime.price;
  const selectedSeatIds = new Set(selectedSeats.map((s) => s.id));

  const handleSeatClick = (seat: ShowtimeSeat) => {
    if (seat.status !== "available") return;

    if (selectedSeatIds.has(seat.id)) {
      // Deselect seat
      onSeatsChange(selectedSeats.filter((s) => s.id !== seat.id));
    } else if (selectedSeats.length < maxSeats) {
      // Select seat
      onSeatsChange([...selectedSeats, seat]);
    }
  };

  const getSeatStyle = (seat: ShowtimeSeat) => {
    const isSelected = selectedSeatIds.has(seat.id);

    if (seat.status !== "available") {
      return "bg-muted text-muted-foreground border-muted cursor-not-allowed opacity-60";
    }
    if (isSelected) {
      return "bg-primary text-primary-foreground border-primary";
    }
    // Available
    return "bg-background border-green-500 text-green-600 hover:bg-green-500/10 cursor-pointer";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-xl font-bold">Select Your Seats</h2>
            <p className="text-sm text-muted-foreground">{movie.title}</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full max-w-md" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-xl font-bold">Select Your Seats</h2>
        </div>
        <div className="text-center py-8 text-destructive">
          <AlertCircle className="h-12 w-12 mx-auto mb-3" />
          <p>Failed to load seats. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h2 className="text-xl font-bold">Select Your Seats</h2>
          <p className="text-sm text-muted-foreground">
            {movie.title} • {showtime.theater?.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {format(new Date(showtime.show_date), "EEE, MMM d")} at {showtime.show_time}
          </p>
        </div>
      </div>

      {/* Seat selection info */}
      <div className="text-center text-sm text-muted-foreground">
        Select {maxSeats} seat{maxSeats > 1 ? "s" : ""} ({selectedSeats.length}/{maxSeats} selected)
      </div>

      {/* Screen indicator */}
      <div className="flex flex-col items-center gap-2 py-4">
        <div className="w-3/4 h-2 bg-gradient-to-t from-primary/50 to-transparent rounded-t-full" />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Monitor className="h-4 w-4" />
          <span>SCREEN</span>
        </div>
      </div>

      {/* Seat map */}
      <div className="overflow-x-auto pb-4">
        <div className="flex flex-col items-center gap-2 min-w-fit">
          {Array.from(groupedSeats.entries()).map(([row, rowSeats]) => (
            <div key={row} className="flex items-center gap-1">
              {/* Row label */}
              <span className="w-6 text-center text-xs font-medium text-muted-foreground">
                {row}
              </span>
              
              {/* Seats */}
              <div className="flex gap-1">
                {rowSeats.map((seat, idx) => (
                  <div key={seat.id} className="flex items-center">
                    {/* Aisle gap in the middle */}
                    {idx === 6 && <div className="w-4" />}
                    
                    <button
                      onClick={() => handleSeatClick(seat)}
                      disabled={seat.status !== "available"}
                      className={cn(
                        "w-7 h-7 text-xs font-medium rounded border-2 transition-all flex items-center justify-center",
                        getSeatStyle(seat)
                      )}
                      title={`${row}${seat.seat_number} - ${seat.status}`}
                    >
                      {seat.seat_number}
                    </button>
                  </div>
                ))}
              </div>
              
              {/* Row label (right side) */}
              <span className="w-6 text-center text-xs font-medium text-muted-foreground">
                {row}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded border-2 border-green-500 bg-background" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded border-2 border-primary bg-primary" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded border-2 border-muted bg-muted opacity-60" />
          <span>Filled</span>
        </div>
      </div>

      {/* Selected seats summary */}
      {selectedSeats.length > 0 && (
        <div className="bg-secondary rounded-lg p-3">
          <div className="flex items-center justify-between text-sm">
            <div>
              <span className="text-muted-foreground">Selected: </span>
              <span className="font-medium">
                {selectedSeats
                  .sort((a, b) => a.seat_row.localeCompare(b.seat_row) || a.seat_number - b.seat_number)
                  .map((s) => `${s.seat_row}${s.seat_number}`)
                  .join(", ")}
              </span>
            </div>
            <div className="text-primary font-bold">
              ₹{totalAmount.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button
          onClick={onProceed}
          disabled={selectedSeats.length !== maxSeats}
          className="flex-1"
        >
          {selectedSeats.length === maxSeats
            ? `Proceed to Payment`
            : `Select ${maxSeats - selectedSeats.length} more`}
        </Button>
      </div>
    </div>
  );
};

export default SeatMap;
