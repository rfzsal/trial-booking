export const HOLD_DURATION_MS = 5 * 60 * 1000;
export const TRIAL_PRICE_IDR = 150_000;

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PAYMENT_FAILED"
  | "SOLD_OUT"
  | "CANCELLED"
  | "EXPIRED";

export type PaymentResult = "success" | "failure";

export type CheckoutStudent = {
  id: string;
  name: string;
  joined: boolean;
};

export type CheckoutPageModel = {
  trialClassId: string;
  title: string;
  formattedStartsAt: string;
  capacity: number;
  availableSeats: number;
  formattedPrice: string;
  students: CheckoutStudent[];
  soldOut: boolean;
};

export type BookingStatusPageModel = {
  bookingId: string;
  classTitle: string;
  childName: string;
  formattedStartsAt: string;
  formattedPrice: string;
  latestPayment: string;
  expiresAt: string | null;
  pending: boolean;
  showBackButton: boolean;
  status: {
    label: string;
    tone: "pending" | "success" | "failed";
    description: string;
  };
};
