import "server-only";

import type {
  TeacherClassSummary,
  TeacherRoster,
} from "@/features/teacher/contracts";
import {
  findTeacherClasses,
  findTeacherRoster,
} from "@/features/teacher/data/teacher.repository";
import { ApplicationError } from "@/shared/errors/application-error";

export async function getTeacherClasses(
  teacherId: string,
): Promise<TeacherClassSummary[]> {
  const classes = await findTeacherClasses(teacherId);

  return classes.map((trialClass) => ({
    id: trialClass.id,
    title: trialClass.title,
    capacity: trialClass.capacity,
    confirmedCount: trialClass._count.bookings,
  }));
}

export async function getTeacherRoster(
  trialClassId: string,
  teacherId: string,
): Promise<TeacherRoster> {
  const trialClass = await findTeacherRoster(trialClassId, teacherId);
  if (!trialClass) {
    throw new ApplicationError("NOT_FOUND", "Class not found.");
  }

  return {
    id: trialClass.id,
    title: trialClass.title,
    capacity: trialClass.capacity,
    students: trialClass.bookings.map((booking) => ({
      bookingId: booking.id,
      name: booking.student.name,
    })),
  };
}

export async function getTeacherRosterApi(
  trialClassId: string,
  teacherId: string,
) {
  const trialClass = await findTeacherRoster(trialClassId, teacherId);
  if (!trialClass) {
    throw new ApplicationError("NOT_FOUND", "Class not found.");
  }

  return {
    class: {
      id: trialClass.id,
      title: trialClass.title,
      startsAt: trialClass.startsAt,
      capacity: trialClass.capacity,
    },
    confirmedCount: trialClass.bookings.length,
    roster: trialClass.bookings.map((booking) => ({
      bookingId: booking.id,
      student: booking.student,
      confirmedAt: booking.confirmedAt,
    })),
  };
}
