"use server";

import { redirect } from "next/navigation";
import { BookingError, createBookingHold } from "@/lib/bookings";
import { getCurrentUser } from "@/lib/auth/session";

export type CheckoutState = { error?: string };

export async function bookTrial(_previousState: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user || user.role !== "PARENT") return { error: "Please sign in again." };
  const trialClassId = formData.get("trialClassId");
  const studentId = formData.get("studentId");
  if (typeof trialClassId !== "string" || typeof studentId !== "string") return { error: "Choose a child before booking." };

  let bookingId: string;
  try {
    const booking = await createBookingHold({ trialClassId, studentId, parentId: user.id });
    bookingId = booking.id;
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }
  redirect(`/bookings/${bookingId}/status`);
}