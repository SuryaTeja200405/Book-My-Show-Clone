import { useState } from "react";
import { Movie } from "@/hooks/useMovies";
import { MovieShowtime } from "@/hooks/useTheaters";
import { ShowtimeSeat } from "@/hooks/useSeats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, ChevronLeft, Smartphone, Wallet } from "lucide-react";
import { format } from "date-fns";

interface PaymentStepProps {
  movie: Movie;
  showtime: MovieShowtime;
  seats: number;
  selectedSeats: ShowtimeSeat[];
  totalAmount: number;
  onPayment: () => void;
  onBack: () => void;
  isProcessing: boolean;
}

type PaymentMethod = "credit" | "debit" | "upi";

const PaymentStep = ({
  movie,
  showtime,
  seats,
  selectedSeats,
  totalAmount,
  onPayment,
  onBack,
  isProcessing,
}: PaymentStepProps) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("credit");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upiId, setUpiId] = useState("");

  const seatLabels = selectedSeats
    .sort((a, b) => a.seat_row.localeCompare(b.seat_row) || a.seat_number - b.seat_number)
    .map((s) => `${s.seat_row}${s.seat_number}`)
    .join(", ");

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(" ") : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  const isCardFormValid = () => {
    return (
      cardNumber.replace(/\s/g, "").length === 16 &&
      cardName.trim().length > 0 &&
      expiry.length === 5 &&
      cvv.length === 3
    );
  };

  const isUpiValid = () => {
    return upiId.includes("@") && upiId.length >= 5;
  };

  const isFormValid = () => {
    if (paymentMethod === "upi") {
      return isUpiValid();
    }
    return isCardFormValid();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} disabled={isProcessing}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          <h2 className="text-xl font-bold">Payment</h2>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-secondary rounded-lg p-4 space-y-3">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Order Summary
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Movie</span>
            <span className="font-medium">{movie.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Theater</span>
            <span className="font-medium text-right max-w-[60%]">{showtime.theater?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Date & Time</span>
            <span className="font-medium">
              {format(new Date(showtime.show_date), "MMM d")} at {showtime.show_time}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Seats ({seats})</span>
            <span className="font-medium">{seatLabels}</span>
          </div>
        </div>
        <div className="border-t border-border pt-3 flex justify-between items-center">
          <span className="font-semibold">Total Amount</span>
          <span className="text-xl font-bold text-primary">₹{totalAmount.toLocaleString()}</span>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="space-y-3">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Select Payment Method
        </h3>
        <RadioGroup
          value={paymentMethod}
          onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
          className="grid grid-cols-3 gap-2"
        >
          <Label
            htmlFor="credit"
            className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
              paymentMethod === "credit"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/50"
            }`}
          >
            <RadioGroupItem value="credit" id="credit" className="sr-only" />
            <CreditCard className="h-5 w-5" />
            <span className="text-xs font-medium">Credit Card</span>
          </Label>
          <Label
            htmlFor="debit"
            className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
              paymentMethod === "debit"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/50"
            }`}
          >
            <RadioGroupItem value="debit" id="debit" className="sr-only" />
            <Wallet className="h-5 w-5" />
            <span className="text-xs font-medium">Debit Card</span>
          </Label>
          <Label
            htmlFor="upi"
            className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
              paymentMethod === "upi"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/50"
            }`}
          >
            <RadioGroupItem value="upi" id="upi" className="sr-only" />
            <Smartphone className="h-5 w-5" />
            <span className="text-xs font-medium">UPI</span>
          </Label>
        </RadioGroup>
      </div>

      {/* Payment Form */}
      <div className="space-y-4">
        {(paymentMethod === "credit" || paymentMethod === "debit") && (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
                disabled={isProcessing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cardName">Cardholder Name</Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                disabled={isProcessing}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input
                  id="expiry"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  maxLength={5}
                  disabled={isProcessing}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  type="password"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                  maxLength={3}
                  disabled={isProcessing}
                />
              </div>
            </div>
          </div>
        )}

        {paymentMethod === "upi" && (
          <div className="space-y-2">
            <Label htmlFor="upiId">UPI ID</Label>
            <Input
              id="upiId"
              placeholder="yourname@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              disabled={isProcessing}
            />
            <p className="text-xs text-muted-foreground">
              Enter your UPI ID (e.g., name@okbank, phone@paytm)
            </p>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        🔒 This is a demo payment. No real transaction will occur.
      </p>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1" disabled={isProcessing}>
          Back
        </Button>
        <Button
          onClick={onPayment}
          disabled={isProcessing || !isFormValid()}
          className="flex-1"
        >
          {isProcessing ? "Processing..." : `Pay ₹${totalAmount.toLocaleString()}`}
        </Button>
      </div>
    </div>
  );
};

export default PaymentStep;
