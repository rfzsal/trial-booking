import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";

export async function getCheckoutSnapshot(input: {
  trialClassId: string;
  parentId: string;
  now: Date;
}) {
  const [trialClass, students] = await Promise.all([
    prisma.trialClass.findUnique({
      where: { id: input.trialClassId },
      select: {
        id: true,
        title: true,
        startsAt: true,
        capacity: true,
        status: true,
        _count: {
          select: {
            bookings: {
              where: {
                OR: [
                  { status: "CONFIRMED" },
                  {
                    status: "PENDING_PAYMENT",
                    expiresAt: { gt: input.now },
                  },
                ],
              },
            },
          },
        },
      },
    }),
    prisma.student.findMany({
      where: { parentId: input.parentId },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        bookings: {
          where: {
            trialClassId: input.trialClassId,
            status: "CONFIRMED",
          },
          select: { id: true },
          take: 1,
        },
      },
    }),
  ]);

  return { trialClass, students };
}

export async function getOwnedBookingStatusSnapshot(input: {
  bookingId: string;
  parentId: string;
}) {
  return prisma.booking.findFirst({
    where: {
      id: input.bookingId,
      bookedById: input.parentId,
    },
    select: {
      id: true,
      status: true,
      expiresAt: true,
      trialClass: {
        select: {
          title: true,
          startsAt: true,
        },
      },
      student: {
        select: { name: true },
      },
      payments: {
        orderBy: { createdAt: "desc" },
        select: { status: true },
        take: 1,
      },
    },
  });
}

class BookingTransactionRepository {
  constructor(private readonly transaction: Prisma.TransactionClient) {}

  async lockTrialClass(trialClassId: string) {
    const rows = await this.transaction.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "TrialClass" WHERE "id" = ${trialClassId} FOR UPDATE
    `;
    return Boolean(rows[0]);
  }

  async lockBooking(bookingId: string) {
    await this.transaction.$queryRaw`
      SELECT "id" FROM "Booking" WHERE "id" = ${bookingId} FOR UPDATE
    `;
  }

  async expirePendingHolds(trialClassId: string, now: Date) {
    await this.transaction.booking.updateMany({
      where: {
        trialClassId,
        status: "PENDING_PAYMENT",
        expiresAt: { lte: now },
      },
      data: { status: "EXPIRED" },
    });
  }

  getTrialClass(trialClassId: string) {
    return this.transaction.trialClass.findUnique({
      where: { id: trialClassId },
      select: {
        id: true,
        capacity: true,
        startsAt: true,
        status: true,
      },
    });
  }

  getOwnedStudent(studentId: string, parentId: string) {
    return this.transaction.student.findFirst({
      where: { id: studentId, parentId },
      select: { id: true, name: true },
    });
  }

  getActiveStudentBooking(trialClassId: string, studentId: string) {
    return this.transaction.booking.findFirst({
      where: {
        trialClassId,
        studentId,
        status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
      },
      select: { id: true, status: true },
    });
  }

  countOccupiedSeats(trialClassId: string, now: Date) {
    return this.transaction.booking.count({
      where: {
        trialClassId,
        OR: [
          { status: "CONFIRMED" },
          { status: "PENDING_PAYMENT", expiresAt: { gt: now } },
        ],
      },
    });
  }

  createPendingBooking(input: {
    trialClassId: string;
    studentId: string;
    parentId: string;
    expiresAt: Date;
  }) {
    return this.transaction.booking.create({
      data: {
        trialClassId: input.trialClassId,
        studentId: input.studentId,
        bookedById: input.parentId,
        status: "PENDING_PAYMENT",
        expiresAt: input.expiresAt,
      },
      select: { id: true, status: true },
    });
  }

  getBookingClassId(bookingId: string) {
    return this.transaction.booking.findUnique({
      where: { id: bookingId },
      select: { trialClassId: true },
    });
  }

  getPaymentBooking(bookingId: string) {
    return this.transaction.booking.findUnique({
      where: { id: bookingId },
      select: {
        id: true,
        bookedById: true,
        trialClassId: true,
        status: true,
        expiresAt: true,
        trialClass: {
          select: { capacity: true },
        },
      },
    });
  }

  countConfirmedSeats(trialClassId: string) {
    return this.transaction.booking.count({
      where: { trialClassId, status: "CONFIRMED" },
    });
  }

  markExpired(bookingId: string) {
    return this.transaction.booking.update({
      where: { id: bookingId },
      data: { status: "EXPIRED" },
      select: { id: true, status: true },
    });
  }

  async recordFailedPayment(input: {
    bookingId: string;
    amount: number;
    providerReference: string;
    completedAt: Date;
  }) {
    await this.transaction.payment.create({
      data: {
        bookingId: input.bookingId,
        status: "FAILED",
        amount: input.amount,
        providerReference: input.providerReference,
        failureReason: "Mock card declined",
        completedAt: input.completedAt,
      },
    });

    return this.transaction.booking.update({
      where: { id: input.bookingId },
      data: { status: "PAYMENT_FAILED" },
      select: { id: true, status: true },
    });
  }

  async recordVoidedPayment(input: {
    bookingId: string;
    amount: number;
    providerReference: string;
    completedAt: Date;
  }) {
    await this.transaction.payment.create({
      data: {
        bookingId: input.bookingId,
        status: "VOIDED",
        amount: input.amount,
        providerReference: input.providerReference,
        failureReason: "Class sold out before confirmation",
        completedAt: input.completedAt,
      },
    });

    return this.transaction.booking.update({
      where: { id: input.bookingId },
      data: { status: "SOLD_OUT" },
      select: { id: true, status: true },
    });
  }

  async recordSuccessfulPayment(input: {
    bookingId: string;
    amount: number;
    providerReference: string;
    completedAt: Date;
  }) {
    await this.transaction.payment.create({
      data: {
        bookingId: input.bookingId,
        status: "SUCCEEDED",
        amount: input.amount,
        providerReference: input.providerReference,
        completedAt: input.completedAt,
      },
    });

    return this.transaction.booking.update({
      where: { id: input.bookingId },
      data: {
        status: "CONFIRMED",
        confirmedAt: input.completedAt,
      },
      select: { id: true, status: true },
    });
  }
}

export function runBookingTransaction<T>(
  work: (repository: BookingTransactionRepository) => Promise<T>,
) {
  return prisma.$transaction((transaction) =>
    work(new BookingTransactionRepository(transaction)),
  );
}
