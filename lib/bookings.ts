import "server-only";

import { randomUUID } from "crypto";
import { prisma } from "@/lib/db/prisma";

export const HOLD_DURATION_MS = 5 * 60 * 1000;
export const TRIAL_PRICE_IDR = 150_000;

export class BookingError extends Error {
  constructor(message: string, public readonly code: "NOT_FOUND" | "FORBIDDEN" | "ALREADY_JOINED" | "SOLD_OUT" | "INVALID_STATE" | "EXPIRED") {
    super(message);
  }
}

export async function expirePendingBookings(trialClassId?: string) {
  return prisma.booking.updateMany({
    where: { ...(trialClassId ? { trialClassId } : {}), status: "PENDING_PAYMENT", expiresAt: { lte: new Date() } },
    data: { status: "EXPIRED" },
  });
}

export async function createBookingHold(input: { trialClassId: string; studentId: string; parentId: string }) {
  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "TrialClass" WHERE "id" = ${input.trialClassId} FOR UPDATE
    `;
    if (!rows[0]) throw new BookingError("Trial class not found.", "NOT_FOUND");

    const now = new Date();
    await tx.booking.updateMany({
      where: { trialClassId: input.trialClassId, status: "PENDING_PAYMENT", expiresAt: { lte: now } },
      data: { status: "EXPIRED" },
    });

    const [trialClass, student, existing] = await Promise.all([
      tx.trialClass.findUnique({ where: { id: input.trialClassId } }),
      tx.student.findFirst({ where: { id: input.studentId, parentId: input.parentId } }),
      tx.booking.findFirst({
        where: { trialClassId: input.trialClassId, studentId: input.studentId, status: { in: ["PENDING_PAYMENT", "CONFIRMED"] } },
      }),
    ]);

    if (!trialClass || trialClass.status !== "SCHEDULED") throw new BookingError("This trial class is not available.", "NOT_FOUND");
    if (!student) throw new BookingError("Select one of your children.", "FORBIDDEN");
    if (existing?.status === "CONFIRMED") throw new BookingError(`${student.name} has already joined this class.`, "ALREADY_JOINED");
    if (existing) return existing;

    const occupied = await tx.booking.count({
      where: { trialClassId: input.trialClassId, OR: [{ status: "CONFIRMED" }, { status: "PENDING_PAYMENT", expiresAt: { gt: now } }] },
    });
    if (occupied >= trialClass.capacity) throw new BookingError("This class has just sold out. Please choose another class.", "SOLD_OUT");

    return tx.booking.create({
      data: { trialClassId: input.trialClassId, studentId: input.studentId, bookedById: input.parentId, status: "PENDING_PAYMENT", expiresAt: new Date(now.getTime() + HOLD_DURATION_MS) },
    });
  });
}

export async function recordMockPayment(input: { bookingId: string; parentId: string; result: "success" | "failure" }) {
  return prisma.$transaction(async (tx) => {
    const initial = await tx.booking.findUnique({ where: { id: input.bookingId }, select: { trialClassId: true } });
    if (!initial) throw new BookingError("Booking not found.", "NOT_FOUND");

    await tx.$queryRaw`SELECT "id" FROM "TrialClass" WHERE "id" = ${initial.trialClassId} FOR UPDATE`;
    await tx.$queryRaw`SELECT "id" FROM "Booking" WHERE "id" = ${input.bookingId} FOR UPDATE`;

    const booking = await tx.booking.findUnique({ where: { id: input.bookingId }, include: { trialClass: true } });
    if (!booking) throw new BookingError("Booking not found.", "NOT_FOUND");
    if (booking.bookedById !== input.parentId) throw new BookingError("You cannot update this booking.", "FORBIDDEN");
    if (booking.status === "CONFIRMED") return booking;
    if (booking.status !== "PENDING_PAYMENT") throw new BookingError(`This booking is already ${booking.status.toLowerCase().replaceAll("_", " ")}.`, "INVALID_STATE");

    const now = new Date();
    if (!booking.expiresAt || booking.expiresAt <= now) {
      return tx.booking.update({ where: { id: booking.id }, data: { status: "EXPIRED" } });
    }

    if (input.result === "failure") {
      await tx.payment.create({ data: { bookingId: booking.id, status: "FAILED", amount: TRIAL_PRICE_IDR, providerReference: `mock-failed-${randomUUID()}`, failureReason: "Mock card declined", completedAt: now } });
      return tx.booking.update({ where: { id: booking.id }, data: { status: "PAYMENT_FAILED" } });
    }

    const confirmedCount = await tx.booking.count({ where: { trialClassId: booking.trialClassId, status: "CONFIRMED" } });
    if (confirmedCount >= booking.trialClass.capacity) {
      await tx.payment.create({ data: { bookingId: booking.id, status: "VOIDED", amount: TRIAL_PRICE_IDR, providerReference: `mock-voided-${randomUUID()}`, failureReason: "Class sold out before confirmation", completedAt: now } });
      return tx.booking.update({ where: { id: booking.id }, data: { status: "SOLD_OUT" } });
    }

    await tx.payment.create({ data: { bookingId: booking.id, status: "SUCCEEDED", amount: TRIAL_PRICE_IDR, providerReference: `mock-success-${randomUUID()}`, completedAt: now } });
    return tx.booking.update({ where: { id: booking.id }, data: { status: "CONFIRMED", confirmedAt: now } });
  });
}