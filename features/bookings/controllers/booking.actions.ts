"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  checkoutSchema,
  mockPaymentSchema,
} from "@/features/bookings/schemas/booking.schema";
import {
  createBookingHold,
  recordMockPayment,
} from "@/features/bookings/services/booking.service";
import { requireParent } from "@/features/auth/services/auth.service";
import type { ActionState } from "@/shared/contracts/action-state";
import { isApplicationError } from "@/shared/errors/application-error";

export type CheckoutState = ActionState;
export type PaymentState = ActionState;

export async function bookTrial(
  _previousState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const parsed = checkoutSchema.safeParse({
    trialClassId: formData.get("trialClassId"),
    studentId: formData.get("studentId"),
  });

  if (!parsed.success) {
    return { error: "Choose a child before booking." };
  }

  let bookingId: string;

  try {
    const parent = await requireParent();
    const booking = await createBookingHold({
      ...parsed.data,
      parentId: parent.id,
    });
    bookingId = booking.id;
  } catch (error) {
    if (isApplicationError(error)) {
      return { error: error.message };
    }
    throw error;
  }

  redirect(`/bookings/${bookingId}/status`);
}

export async function submitMockPayment(
  _previousState: PaymentState,
  formData: FormData,
): Promise<PaymentState> {
  const parsed = mockPaymentSchema.safeParse({
    bookingId: formData.get("bookingId"),
    result: formData.get("result"),
  });

  if (!parsed.success) {
    return { error: "Invalid payment request." };
  }

  try {
    const parent = await requireParent();
    const booking = await recordMockPayment({
      ...parsed.data,
      parentId: parent.id,
    });
    revalidatePath(`/bookings/${booking.id}/status`);

    const messageByStatus: Record<string, string> = {
      CONFIRMED: "Payment succeeded. Your trial is confirmed.",
      PAYMENT_FAILED: "Mock payment failed. The seat has been released.",
      SOLD_OUT: "The class sold out before payment could be confirmed.",
      EXPIRED: "The seat hold expired before payment completed.",
    };

    return {
      message:
        messageByStatus[booking.status] ??
        "The booking status has been updated.",
    };
  } catch (error) {
    if (isApplicationError(error)) {
      revalidatePath(`/bookings/${parsed.data.bookingId}/status`);
      return { error: error.message };
    }
    throw error;
  }
}
