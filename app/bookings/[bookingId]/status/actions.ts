"use server";

import { revalidatePath } from "next/cache";
import { BookingError, recordMockPayment } from "@/lib/bookings";
import { getCurrentUser } from "@/lib/auth/session";

export type PaymentState = { error?: string; message?: string };

export async function submitMockPayment(_previousState: PaymentState, formData: FormData): Promise<PaymentState> {
  const user = await getCurrentUser();
  if (!user || user.role !== "PARENT") return { error: "Please sign in again." };
  const bookingId = formData.get("bookingId");
  const result = formData.get("result");
  if (typeof bookingId !== "string" || (result !== "success" && result !== "failure")) return { error: "Invalid payment request." };
  try {
    const booking = await recordMockPayment({ bookingId, parentId: user.id, result });
    revalidatePath(`/bookings/${bookingId}/status`);
    return { message: booking.status === "CONFIRMED" ? "Payment succeeded. Your trial is confirmed." : "Mock payment failed. The seat has been released." };
  } catch (error) {
    if (error instanceof BookingError) {
      revalidatePath(`/bookings/${bookingId}/status`);
      return { error: error.message };
    }
    throw error;
  }
}