import { randomUUID } from "node:crypto";

import { prisma } from "@/infrastructure/database/prisma";

export type BookingStudentFixture = {
  parentId: string;
  studentId: string;
};

export type BookingScenario = {
  classId: string;
  teacherId: string;
  students: BookingStudentFixture[];
};

export async function resetBookingDatabase() {
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.student.deleteMany();
  await prisma.trialClass.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
}

export async function createBookingScenario({
  capacity = 4,
  studentCount,
}: {
  capacity?: number;
  studentCount: number;
}): Promise<BookingScenario> {
  const runId = randomUUID();
  const teacher = await prisma.user.create({
    data: {
      id: `teacher-${runId}`,
      username: `teacher-${runId}`,
      displayName: "Test Teacher",
      password: "not-used-by-booking-tests",
      role: "TEACHER",
    },
    select: { id: true },
  });

  const trialClass = await prisma.trialClass.create({
    data: {
      id: `class-${runId}`,
      teacherId: teacher.id,
      title: "Critical Booking Test Class",
      startsAt: new Date(Date.now() + 24 * 60 * 60 * 1_000),
      capacity,
      status: "SCHEDULED",
    },
    select: { id: true },
  });

  const students: BookingStudentFixture[] = [];
  for (let index = 0; index < studentCount; index += 1) {
    const parent = await prisma.user.create({
      data: {
        id: `parent-${index}-${runId}`,
        username: `parent-${index}-${runId}`,
        displayName: `Test Parent ${index + 1}`,
        password: "not-used-by-booking-tests",
        role: "PARENT",
        students: {
          create: {
            id: `student-${index}-${runId}`,
            name: `Test Student ${index + 1}`,
          },
        },
      },
      select: {
        id: true,
        students: { select: { id: true } },
      },
    });

    students.push({
      parentId: parent.id,
      studentId: parent.students[0].id,
    });
  }

  return {
    classId: trialClass.id,
    teacherId: teacher.id,
    students,
  };
}
