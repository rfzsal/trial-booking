import "server-only";

import { randomUUID } from "crypto";

import {
  type BookingStatus,
  type BookingStatusPageModel,
  type CheckoutPageModel,
  HOLD_DURATION_MS,
  type PaymentResult,
  TRIAL_PRICE_IDR,
} from "@/features/bookings/contracts";
import {
  getCheckoutSnapshot,
  getOwnedBookingStatusSnapshot,
  runBookingTransaction,
} from "@/features/bookings/data/booking.repository";
import { ApplicationError } from "@/shared/errors/application-error";
import {
  formatBookingDate,
  formatClassDate,
  formatEnumLabel,
  formatIdr,
} from "@/shared/formatting/formatters";
import { logger } from "@/shared/logging/logger";

const statusPresentation: Record<
  BookingStatus,
  BookingStatusPageModel["status"]
> = {
  PENDING_PAYMENT: {
    label: "Pending payment",
    tone: "pending",
    description:
      "Your seat is held. Complete payment before the timer ends.",
  },
  CONFIRMED: {
    label: "Confirmed",
    tone: "success",
    description:
      "Payment succeeded and the child is on the class roster.",
  },
  PAYMENT_FAILED: {
    label: "Payment failed",
    tone: "failed",
    description: "Payment was not completed and the seat has been released.",
  },
  SOLD_OUT: {
    label: "Sold out",
    tone: "failed",
    description:
      "The final seat was taken before this booking could be confirmed.",
  },
  CANCELLED: {
    label: "Cancelled",
    tone: "failed",
    description: "This booking was cancelled.",
  },
  EXPIRED: {
    label: "Expired",
    tone: "failed",
    description: "The five-minute hold expired and the seat was released.",
  },
};

export async function getCheckoutPageModel(
  trialClassId: string,
  parentId: string,
): Promise<CheckoutPageModel> {
  const now = new Date();
  const { trialClass, students } = await getCheckoutSnapshot({
    trialClassId,
    parentId,
    now,
  });

  if (!trialClass) {
    throw new ApplicationError("NOT_FOUND", "Trial class not found.");
  }

  const availableSeats = Math.max(
    0,
    trialClass.capacity - trialClass._count.bookings,
  );

  return {
    trialClassId: trialClass.id,
    title: trialClass.title,
    formattedStartsAt: formatClassDate(trialClass.startsAt),
    capacity: trialClass.capacity,
    availableSeats,
    formattedPrice: formatIdr(TRIAL_PRICE_IDR),
    students: students.map((student) => ({
      id: student.id,
      name: student.name,
      joined: student.bookings.length > 0,
    })),
    soldOut:
      trialClass.status !== "SCHEDULED" ||
      trialClass.startsAt <= now ||
      availableSeats === 0,
  };
}

export async function getBookingStatusPageModel(
  bookingId: string,
  parentId: string,
): Promise<BookingStatusPageModel> {
  const booking = await getOwnedBookingStatusSnapshot({
    bookingId,
    parentId,
  });

  if (!booking) {
    throw new ApplicationError("NOT_FOUND", "Booking not found.");
  }

  const now = new Date();
  const effectiveStatus: BookingStatus =
    booking.status === "PENDING_PAYMENT" &&
    (!booking.expiresAt || booking.expiresAt <= now)
      ? "EXPIRED"
      : booking.status;

  return {
    bookingId: booking.id,
    classTitle: booking.trialClass.title,
    childName: booking.student.name,
    formattedStartsAt: formatBookingDate(booking.trialClass.startsAt),
    formattedPrice: formatIdr(TRIAL_PRICE_IDR),
    latestPayment: booking.payments[0]
      ? formatEnumLabel(booking.payments[0].status)
      : "Not attempted",
    expiresAt: booking.expiresAt?.toISOString() ?? null,
    pending: effectiveStatus === "PENDING_PAYMENT",
    showBackButton:
      effectiveStatus !== "PENDING_PAYMENT" &&
      effectiveStatus !== "CONFIRMED",
    status: statusPresentation[effectiveStatus],
  };
}

export async function createBookingHold(input: {
  trialClassId: string;
  studentId: string;
  parentId: string;
}) {
  const result = await runBookingTransaction(async (repository) => {
    const locked = await repository.lockTrialClass(input.trialClassId);
    if (!locked) {
      throw new ApplicationError("NOT_FOUND", "Trial class not found.");
    }

    const now = new Date();
    await repository.expirePendingHolds(input.trialClassId, now);

    const trialClass = await repository.getTrialClass(input.trialClassId);
    const student = await repository.getOwnedStudent(
      input.studentId,
      input.parentId,
    );
    const existing = await repository.getActiveStudentBooking(
      input.trialClassId,
      input.studentId,
    );

    if (
      !trialClass ||
      trialClass.status !== "SCHEDULED" ||
      trialClass.startsAt <= now
    ) {
      throw new ApplicationError(
        "NOT_FOUND",
        "This trial class is not available.",
      );
    }
    if (!student) {
      throw new ApplicationError(
        "FORBIDDEN",
        "Select one of your children.",
      );
    }
    if (existing?.status === "CONFIRMED") {
      throw new ApplicationError(
        "ALREADY_JOINED",
        `${student.name} has already joined this class.`,
      );
    }
    if (existing) return existing;

    const occupied = await repository.countOccupiedSeats(
      input.trialClassId,
      now,
    );
    if (occupied >= trialClass.capacity) {
      throw new ApplicationError(
        "SOLD_OUT",
        "This class has just sold out. Please choose another class.",
      );
    }

    return repository.createPendingBooking({
      ...input,
      expiresAt: new Date(now.getTime() + HOLD_DURATION_MS),
    });
  });

  logger.info("booking.hold.created", {
    bookingId: result.id,
    trialClassId: input.trialClassId,
  });
  return result;
}

export async function recordMockPayment(input: {
  bookingId: string;
  parentId: string;
  result: PaymentResult;
}) {
  const result = await runBookingTransaction(async (repository) => {
    const initial = await repository.getBookingClassId(input.bookingId);
    if (!initial) {
      throw new ApplicationError("NOT_FOUND", "Booking not found.");
    }

    await repository.lockTrialClass(initial.trialClassId);
    await repository.lockBooking(input.bookingId);

    const booking = await repository.getPaymentBooking(input.bookingId);
    if (!booking) {
      throw new ApplicationError("NOT_FOUND", "Booking not found.");
    }
    if (booking.bookedById !== input.parentId) {
      throw new ApplicationError(
        "FORBIDDEN",
        "You cannot update this booking.",
      );
    }
    if (booking.status === "CONFIRMED") {
      return { id: booking.id, status: booking.status };
    }
    if (booking.status !== "PENDING_PAYMENT") {
      throw new ApplicationError(
        "INVALID_STATE",
        `This booking is already ${formatEnumLabel(booking.status).toLowerCase()}.`,
      );
    }

    const now = new Date();
    if (!booking.expiresAt || booking.expiresAt <= now) {
      return repository.markExpired(booking.id);
    }

    if (input.result === "failure") {
      return repository.recordFailedPayment({
        bookingId: booking.id,
        amount: TRIAL_PRICE_IDR,
        providerReference: `mock-failed-${randomUUID()}`,
        completedAt: now,
      });
    }

    const confirmedCount = await repository.countConfirmedSeats(
      booking.trialClassId,
    );
    if (confirmedCount >= booking.trialClass.capacity) {
      return repository.recordVoidedPayment({
        bookingId: booking.id,
        amount: TRIAL_PRICE_IDR,
        providerReference: `mock-voided-${randomUUID()}`,
        completedAt: now,
      });
    }

    return repository.recordSuccessfulPayment({
      bookingId: booking.id,
      amount: TRIAL_PRICE_IDR,
      providerReference: `mock-success-${randomUUID()}`,
      completedAt: now,
    });
  });

  logger.info("booking.payment.completed", {
    bookingId: result.id,
    status: result.status,
  });
  return result;
}
