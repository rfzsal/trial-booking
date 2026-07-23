import "server-only";

import { prisma } from "@/infrastructure/database/prisma";

export async function findTeacherClasses(teacherId: string) {
  return prisma.trialClass.findMany({
    where: { teacherId },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      title: true,
      capacity: true,
      _count: {
        select: {
          bookings: { where: { status: "CONFIRMED" } },
        },
      },
    },
  });
}

export async function findTeacherRoster(
  trialClassId: string,
  teacherId: string,
) {
  return prisma.trialClass.findFirst({
    where: { id: trialClassId, teacherId },
    select: {
      id: true,
      title: true,
      startsAt: true,
      capacity: true,
      bookings: {
        where: { status: "CONFIRMED" },
        orderBy: [{ confirmedAt: "asc" }, { id: "asc" }],
        select: {
          id: true,
          confirmedAt: true,
          student: { select: { id: true, name: true } },
        },
      },
    },
  });
}
