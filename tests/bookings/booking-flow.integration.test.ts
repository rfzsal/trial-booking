import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  createBookingHold,
  recordMockPayment,
} from "@/features/bookings/services/booking.service";
import { getTeacherRoster } from "@/features/teacher/services/teacher.service";
import { prisma } from "@/infrastructure/database/prisma";
import {
  createBookingScenario,
  resetBookingDatabase,
  type BookingStudentFixture,
} from "@/tests/bookings/booking-fixtures";

describe("critical class booking guarantees", () => {
  beforeEach(async () => {
    await resetBookingDatabase();
  });

  afterAll(async () => {
    await resetBookingDatabase();
    await prisma.$disconnect();
  });

  it("prevents duplicate confirmed bookings for the same child and class", async () => {
    const scenario = await createBookingScenario({ studentCount: 1 });
    const student = scenario.students[0];

    await confirmStudent(scenario.classId, student);

    await expect(
      createBookingHold({
        trialClassId: scenario.classId,
        studentId: student.studentId,
        parentId: student.parentId,
      }),
    ).rejects.toMatchObject({ code: "ALREADY_JOINED" });

    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          studentId: student.studentId,
          status: "CONFIRMED",
        },
      }),
    ).resolves.toBe(1);
    await expect(
      prisma.payment.count({
        where: {
          booking: {
            trialClassId: scenario.classId,
            studentId: student.studentId,
          },
          status: "SUCCEEDED",
        },
      }),
    ).resolves.toBe(1);
  });

  it("never confirms more than the class capacity of four", async () => {
    const scenario = await createBookingScenario({ studentCount: 5 });

    for (const student of scenario.students.slice(0, 4)) {
      await confirmStudent(scenario.classId, student);
    }

    const fifthStudent = scenario.students[4];
    await expect(
      createBookingHold({
        trialClassId: scenario.classId,
        studentId: fifthStudent.studentId,
        parentId: fifthStudent.parentId,
      }),
    ).rejects.toMatchObject({ code: "SOLD_OUT" });

    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          status: "CONFIRMED",
        },
      }),
    ).resolves.toBe(4);
    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          studentId: fifthStudent.studentId,
          status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
        },
      }),
    ).resolves.toBe(0);
  });

  it("keeps a failed payment out of the confirmed roster", async () => {
    const scenario = await createBookingScenario({ studentCount: 1 });
    const student = scenario.students[0];
    const hold = await createBookingHold({
      trialClassId: scenario.classId,
      studentId: student.studentId,
      parentId: student.parentId,
    });

    const failedBooking = await recordMockPayment({
      bookingId: hold.id,
      parentId: student.parentId,
      result: "failure",
    });
    const roster = await getTeacherRoster(
      scenario.classId,
      scenario.teacherId,
    );
    const persistedBooking = await prisma.booking.findUniqueOrThrow({
      where: { id: hold.id },
      select: {
        status: true,
        payments: { select: { status: true } },
      },
    });

    expect(failedBooking.status).toBe("PAYMENT_FAILED");
    expect(persistedBooking.status).toBe("PAYMENT_FAILED");
    expect(persistedBooking.payments).toEqual([{ status: "FAILED" }]);
    expect(roster.students).toHaveLength(0);
    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          status: "CONFIRMED",
        },
      }),
    ).resolves.toBe(0);
  });

  it("allows only one winner when two children race for the last seat", async () => {
    const scenario = await createBookingScenario({ studentCount: 5 });

    for (const student of scenario.students.slice(0, 3)) {
      await confirmStudent(scenario.classId, student);
    }

    const contenders = scenario.students.slice(3);
    const results = await Promise.allSettled(
      contenders.map((student) =>
        createBookingHold({
          trialClassId: scenario.classId,
          studentId: student.studentId,
          parentId: student.parentId,
        }),
      ),
    );

    const winnerIndex = results.findIndex(
      (result) => result.status === "fulfilled",
    );
    const loser = results.find((result) => result.status === "rejected");

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(
      1,
    );
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(
      1,
    );
    expect(loser).toMatchObject({
      status: "rejected",
      reason: { code: "SOLD_OUT" },
    });

    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
        },
      }),
    ).resolves.toBe(4);

    const winningResult = results[winnerIndex];
    const winningStudent = contenders[winnerIndex];
    if (winningResult.status !== "fulfilled") {
      throw new Error("Expected one successful final-seat hold.");
    }

    await recordMockPayment({
      bookingId: winningResult.value.id,
      parentId: winningStudent.parentId,
      result: "success",
    });

    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          status: "CONFIRMED",
        },
      }),
    ).resolves.toBe(4);
    await expect(
      prisma.booking.count({
        where: {
          trialClassId: scenario.classId,
          studentId: { in: contenders.map((student) => student.studentId) },
          status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
        },
      }),
    ).resolves.toBe(1);
  });
});

async function confirmStudent(
  trialClassId: string,
  student: BookingStudentFixture,
) {
  const hold = await createBookingHold({
    trialClassId,
    studentId: student.studentId,
    parentId: student.parentId,
  });

  return recordMockPayment({
    bookingId: hold.id,
    parentId: student.parentId,
    result: "success",
  });
}
