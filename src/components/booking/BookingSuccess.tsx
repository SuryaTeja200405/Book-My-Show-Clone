import { useNavigate } from "react-router-dom";
import { Movie } from "@/hooks/useMovies";
import { MovieShowtime } from "@/hooks/useTheaters";
import { ShowtimeSeat } from "@/hooks/useSeats";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { format } from "date-fns";

interface BookingSuccessProps {
  movie: Movie;
  showtime: MovieShowtime;
  seats: number;
  selectedSeats: ShowtimeSeat[];
  onClose: () => void;
}

const BookingSuccess = ({ movie, showtime, seats, selectedSeats, onClose }: BookingSuccessProps) => {
  const navigate = useNavigate();

  const seatLabels = selectedSeats
    .sort((a, b) => a.seat_row.localeCompare(b.seat_row) || a.seat_number - b.seat_number)
    .map((s) => `${s.seat_row}${s.seat_number}`)
    .join(", ");

  return (
    <div className="space-y-6 text-center">
      <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
      <h2 className="text-xl font-bold">Booking Confirmed!</h2>

      <div className="space-y-2">
        <p className="text-lg font-medium">{movie.title}</p>
        <p className="text-muted-foreground">{showtime.theater?.name}</p>
        <p className="text-muted-foreground">
          {format(new Date(showtime.show_date), "EEEE, MMMM d")} at {showtime.show_time}
        </p>
        <p className="text-muted-foreground">
          Seats: <span className="font-medium text-foreground">{seatLabels}</span>
        </p>
      </div>

      <div className="bg-secondary rounded-lg p-4">
        <p className="text-sm text-muted-foreground">
          Your e-ticket has been sent to your registered email address.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button variant="outline" onClick={onClose} className="flex-1">
          Close
        </Button>
        <Button onClick={() => navigate("/bookings")} className="flex-1">
          View My Bookings
        </Button>
      </div>
    </div>
  );
};

export default BookingSuccess;
