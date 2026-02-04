import { useState, useEffect } from "react";
import { Movie } from "@/hooks/useMovies";
import { MovieShowtime } from "@/hooks/useTheaters";
import { ShowtimeSeat, useBookSeats } from "@/hooks/useSeats";
import { useCreateBooking, useUpdateBookingPayment } from "@/hooks/useBookings";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import TheaterSelection from "@/components/booking/TheaterSelection";
import SeatCountSelection from "@/components/booking/SeatCountSelection";
import SeatMap from "@/components/booking/SeatMap";
import PaymentStep from "@/components/booking/PaymentStep";
import BookingSuccess from "@/components/booking/BookingSuccess";

interface BookingDialogProps {
  movie: Movie;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type BookingStep = "theaters" | "seat-count" | "seat-map" | "payment" | "success";

const BookingDialog = ({ movie, open, onOpenChange }: BookingDialogProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const createBooking = useCreateBooking();
  const updatePayment = useUpdateBookingPayment();
  const bookSeats = useBookSeats();

  const [step, setStep] = useState<BookingStep>("theaters");
  const [selectedShowtime, setSelectedShowtime] = useState<MovieShowtime | null>(null);
  const [seatCount, setSeatCount] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState<ShowtimeSeat[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentBookingId, setCurrentBookingId] = useState<string | null>(null);

  const totalAmount = selectedShowtime ? selectedSeats.length * selectedShowtime.price : 0;

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setStep("theaters");
      setSelectedShowtime(null);
      setSeatCount(1);
      setSelectedSeats([]);
      setCurrentBookingId(null);
    }
  }, [open]);

  const handleSelectShowtime = (showtime: MovieShowtime) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to book tickets.",
        variant: "destructive",
      });
      onOpenChange(false);
      navigate("/auth");
      return;
    }

    setSelectedShowtime(showtime);
    setStep("seat-count");
  };

  const handleSeatCountConfirm = () => {
    setSelectedSeats([]);
    setStep("seat-map");
  };

  const handleProceedToPayment = async () => {
    if (!user || !selectedShowtime || selectedSeats.length !== seatCount) return;

    setIsProcessing(true);
    try {
      const booking = await createBooking.mutateAsync({
        movie_id: movie.id,
        booking_date: selectedShowtime.show_date,
        show_time: selectedShowtime.show_time,
        seats: seatCount,
        total_amount: totalAmount,
      });

      setCurrentBookingId(booking.id);
      setStep("payment");

      toast({
        title: "📧 Booking Initiated",
        description: "Confirmation will be sent to your email once payment is complete.",
      });
    } catch (error) {
      toast({
        title: "Booking Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMockPayment = async () => {
    if (!currentBookingId || !selectedShowtime) return;

    setIsProcessing(true);

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      // Update payment status
      await updatePayment.mutateAsync({
        bookingId: currentBookingId,
        status: "paid",
      });

      // Mark seats as booked
      await bookSeats.mutateAsync({
        seatIds: selectedSeats.map((s) => s.id),
        showtimeId: selectedShowtime.id,
        bookingId: currentBookingId,
      });

      setStep("success");

      toast({
        title: "📧 Booking Confirmed!",
        description: `Your e-ticket for "${movie.title}" has been sent to your email.`,
      });
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        {step === "theaters" && (
          <TheaterSelection
            movie={movie}
            onSelectShowtime={handleSelectShowtime}
            onBack={handleClose}
          />
        )}

        {step === "seat-count" && selectedShowtime && (
          <SeatCountSelection
            movie={movie}
            showtime={selectedShowtime}
            seatCount={seatCount}
            onSeatCountChange={setSeatCount}
            onProceed={handleSeatCountConfirm}
            onBack={() => setStep("theaters")}
            onShowtimeChange={setSelectedShowtime}
          />
        )}

        {step === "seat-map" && selectedShowtime && (
          <SeatMap
            movie={movie}
            showtime={selectedShowtime}
            maxSeats={seatCount}
            selectedSeats={selectedSeats}
            onSeatsChange={setSelectedSeats}
            onProceed={handleProceedToPayment}
            onBack={() => setStep("seat-count")}
          />
        )}

        {step === "payment" && selectedShowtime && (
          <PaymentStep
            movie={movie}
            showtime={selectedShowtime}
            seats={seatCount}
            selectedSeats={selectedSeats}
            totalAmount={totalAmount}
            onPayment={handleMockPayment}
            onBack={() => setStep("seat-map")}
            isProcessing={isProcessing}
          />
        )}

        {step === "success" && selectedShowtime && (
          <BookingSuccess
            movie={movie}
            showtime={selectedShowtime}
            seats={seatCount}
            selectedSeats={selectedSeats}
            onClose={handleClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BookingDialog;
